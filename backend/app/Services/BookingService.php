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
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class BookingService
{

    public function createBooking(array $data, ?User $user = null): Booking
    {
        return DB::transaction(function () use ($data, $user) {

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

            $totalQuantity = 0;
            $totalAmount = 0.00;
            $itemsToCreate = [];

            foreach ($requestedQuantities as $tierId => $requestedQty) {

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

                $remaining = $this->calculateRemainingSeats($tier);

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

            $booking = Booking::create([
                'event_id' => $event->id,
                'user_id' => $user?->id,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'] ?? null,
                'total_quantity' => $totalQuantity,
                'total_amount' => $totalAmount,
                'currency' => $data['currency'] ?? ($event->currency ?: 'CAD'),
                'status' => BookingStatus::PENDING,
                'expires_at' => now()->addMinutes(15),
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($itemsToCreate as $itemData) {
                $booking->items()->create($itemData);
            }

            return $booking->load(['items.ticketTier', 'event']);
        });
    }

    /**
     * Create a complimentary (free) booking granted directly by an admin.
     */
    public function createComplimentaryBooking(array $data, User $admin): Booking
    {
        return DB::transaction(function () use ($data, $admin) {
            $event = Event::where('id', $data['event_id'])->lockForUpdate()->firstOrFail();

            if ($event->end_date && $event->end_date->isPast()) {
                throw ValidationException::withMessages([
                    'event_id' => [__('This event has already ended.')],
                ]);
            }

            $requestedQuantities = [];
            $attendeeDetailsByTier = [];
            foreach ($data['items'] as $item) {
                $tierId = (int) $item['ticket_tier_id'];
                $qty = (int) $item['quantity'];
                $requestedQuantities[$tierId] = ($requestedQuantities[$tierId] ?? 0) + $qty;
                if (! empty($item['attendee_details'])) {
                    $attendeeDetailsByTier[$tierId] = array_merge(
                        $attendeeDetailsByTier[$tierId] ?? [],
                        $item['attendee_details']
                    );
                }
            }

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

            $totalQuantity = 0;
            $itemsToCreate = [];

            foreach ($requestedQuantities as $tierId => $requestedQty) {
                $tier = $tiers->get($tierId);
                $remaining = $this->calculateRemainingSeats($tier);

                if ($requestedQty > $remaining) {
                    throw ValidationException::withMessages([
                        'items' => [__("Insufficient seats for ':name'. Only :count seats remaining.", [
                            'name' => $tier->name_en,
                            'count' => max(0, $remaining),
                        ])],
                    ]);
                }

                $totalQuantity += $requestedQty;
                $itemsToCreate[] = [
                    'ticket_tier_id' => $tier->id,
                    'quantity' => $requestedQty,
                    'unit_price' => 0.00,
                    'subtotal' => 0.00,
                    'attendee_details' => $attendeeDetailsByTier[$tierId] ?? null,
                ];
            }

            $recipientUserId = User::where('email', $data['customer_email'])->value('id');

            $booking = Booking::create([
                'event_id' => $event->id,
                'user_id' => $recipientUserId,
                'customer_name' => $data['customer_name'],
                'customer_email' => $data['customer_email'],
                'customer_phone' => $data['customer_phone'] ?? null,
                'total_quantity' => $totalQuantity,
                'total_amount' => 0.00,
                'currency' => $event->currency ?: 'CAD',
                'status' => BookingStatus::CONFIRMED,
                'is_complimentary' => true,
                'granted_by' => $admin->id,
                'expires_at' => null,
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($itemsToCreate as $itemData) {
                $booking->items()->create($itemData);
            }

            Log::info('Complimentary tickets granted by admin', [
                'admin_id' => $admin->id,
                'booking_id' => $booking->id,
                'booking_number' => $booking->booking_number,
                'event_id' => $event->id,
                'recipient_email' => $booking->customer_email,
                'total_quantity' => $totalQuantity,
            ]);

            return $booking->load(['items.ticketTier', 'event', 'grantedBy']);
        });
    }

    protected function calculateRemainingSeats(TicketTier $tier): int
    {
        $reservedSeats = (int) BookingItem::where('ticket_tier_id', $tier->id)
            ->whereHas('booking', function ($q) {
                $q->where('status', BookingStatus::CONFIRMED->value)
                    ->orWhere(function ($sub) {
                        $sub->where('status', BookingStatus::PENDING->value)
                            ->where('expires_at', '>', now());
                    });
            })
            ->sum('quantity');

        return $tier->capacity - $reservedSeats;
    }

    public function confirmBooking(Booking $booking): Booking
    {
        $booking->update([
            'status' => BookingStatus::CONFIRMED,
            'expires_at' => null,
        ]);

        return $booking->fresh(['items.ticketTier', 'event']);
    }

    public function cancelBooking(Booking $booking, ?string $reason = null): Booking
    {
        $booking->update([
            'status' => BookingStatus::CANCELLED,
            'notes' => $reason ? trim(($booking->notes ?? '') . "\nCancelled reason: " . $reason) : $booking->notes,
        ]);

        return $booking->fresh(['items.ticketTier', 'event']);
    }

    public function releaseExpiredBookings(): int
    {
        return Booking::where('status', BookingStatus::PENDING->value)
            ->where('expires_at', '<', now())
            ->update(['status' => BookingStatus::EXPIRED->value]);
    }
}
