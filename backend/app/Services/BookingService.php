<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\EventStatus;
use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Event;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingService
{
    /**
     * Create a new booking reservation with strict pessimistic locking to prevent overselling.
     *
     * @throws ValidationException
     */
    public function createBooking(array $data, ?User $user = null): Booking
    {
        return DB::transaction(function () use ($data, $user) {
            // 1. Lock and verify event
            $event = Event::where('id', $data['event_id'])->lockForUpdate()->firstOrFail();

            if ($event->status !== EventStatus::Published) {
                throw ValidationException::withMessages([
                    'event_id' => [__('This event is currently not open for ticket reservations.')],
                ]);
            }

            if ($event->end_date->isPast()) {
                throw ValidationException::withMessages([
                    'event_id' => [__('This event has already ended.')],
                ]);
            }

            // 2. Aggregate quantities by tier
            $requestedQuantities = [];
            $attendeeDetailsByTier = [];
            foreach ($data['items'] as $item) {
                $tierId = (int) $item['ticket_tier_id'];
                $qty = (int) $item['quantity'];
                $requestedQuantities[$tierId] = ($requestedQuantities[$tierId] ?? 0) + $qty;
                if (! empty($item['attendee_details'])) {
                    $attendeeDetailsByTier[$tierId] = $item['attendee_details'];
                }
            }

            // 3. Lock requested tiers
            $tierIds = array_keys($requestedQuantities);
            $tiers = TicketTier::where('event_id', $event->id)
                ->whereIn('id', $tierIds)
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            if ($tiers->count() !== count($tierIds)) {
                throw ValidationException::withMessages([
                    'items' => [__('One or more selected ticket tiers are invalid for this event.')],
                ]);
            }

            // 4. Validate tier availability, limits, and capacity
            $totalQuantity = 0;
            $totalAmount = 0.00;
            $itemsToCreate = [];

            foreach ($requestedQuantities as $tierId => $requestedQty) {
                /** @var TicketTier $tier */
                $tier = $tiers->get($tierId);

                if (! $tier->is_active) {
                    throw ValidationException::withMessages([
                        'items' => [__("The tier ':name' is not active.", ['name' => $tier->name_en])],
                    ]);
                }

                $now = now();
                if ($tier->sales_start_date && $now->lt($tier->sales_start_date)) {
                    throw ValidationException::withMessages([
                        'items' => [__("Sales for ':name' have not started yet.", ['name' => $tier->name_en])],
                    ]);
                }

                if ($tier->sales_end_date && $now->gt($tier->sales_end_date)) {
                    throw ValidationException::withMessages([
                        'items' => [__("Sales for ':name' have ended.", ['name' => $tier->name_en])],
                    ]);
                }

                if ($requestedQty > $tier->max_per_order) {
                    throw ValidationException::withMessages([
                        'items' => [__("Maximum allowed tickets for ':name' per order is :max.", [
                            'name' => $tier->name_en,
                            'max' => $tier->max_per_order,
                        ])],
                    ]);
                }

                // Calculate currently reserved seats with active locks
                $reservedSeats = (int) BookingItem::where('ticket_tier_id', $tier->id)
                    ->whereHas('booking', function ($q) {
                        $q->where('status', BookingStatus::CONFIRMED->value)
                            ->orWhere(function ($sub) {
                                $sub->where('status', BookingStatus::PENDING->value)
                                    ->where('expires_at', '>', now());
                            });
                    })
                    ->sum('quantity');

                $remaining = $tier->capacity - $reservedSeats;

                if ($requestedQty > $remaining) {
                    throw ValidationException::withMessages([
                        'items' => [__("Insufficient seats for ':name'. Only :count seats remaining.", [
                            'name' => $tier->name_en,
                            'count' => max(0, $remaining),
                        ])],
                    ]);
                }

                $subtotal = round($tier->price * $requestedQty, 2);
                $totalQuantity += $requestedQty;
                $totalAmount += $subtotal;

                $itemsToCreate[] = [
                    'ticket_tier_id' => $tier->id,
                    'quantity' => $requestedQty,
                    'unit_price' => $tier->price,
                    'subtotal' => $subtotal,
                    'attendee_details' => $attendeeDetailsByTier[$tierId] ?? null,
                ];
            }

            // 5. Create Booking record (15-minute hold window)
            $booking = Booking::create([
                'event_id' => $event->id,
                'user_id' => $user?->id,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'] ?? null,
                'total_quantity' => $totalQuantity,
                'total_amount' => $totalAmount,
                'currency' => $data['currency'] ?? 'USD',
                'status' => BookingStatus::PENDING,
                'expires_at' => now()->addMinutes(15),
                'notes' => $data['notes'] ?? null,
            ]);

            // 6. Create Booking Items
            foreach ($itemsToCreate as $itemData) {
                $booking->items()->create($itemData);
            }

            return $booking->load(['items.ticketTier', 'event']);
        });
    }

    /**
     * Confirm a booking (e.g. after successful payment in Phase 7 or admin manual confirmation).
     */
    public function confirmBooking(Booking $booking): Booking
    {
        $booking->update([
            'status' => BookingStatus::CONFIRMED,
            'expires_at' => null,
        ]);

        return $booking->fresh(['items.ticketTier', 'event']);
    }

    /**
     * Cancel an active booking and immediately release seats back to pool.
     */
    public function cancelBooking(Booking $booking, ?string $reason = null): Booking
    {
        $booking->update([
            'status' => BookingStatus::CANCELLED,
            'notes' => $reason ? trim(($booking->notes ?? '') . "\nCancelled reason: " . $reason) : $booking->notes,
        ]);

        return $booking->fresh(['items.ticketTier', 'event']);
    }

    /**
     * Release expired pending reservations.
     */
    public function releaseExpiredBookings(): int
    {
        return Booking::where('status', BookingStatus::PENDING->value)
            ->where('expires_at', '<', now())
            ->update(['status' => BookingStatus::EXPIRED->value]);
    }
}
