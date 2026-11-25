<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Bookings\StoreTicketTierRequest;
use App\Http\Requests\Bookings\UpdateTicketTierRequest;
use App\Http\Resources\TicketTierResource;
use App\Models\BookingItem;
use App\Models\Event;
use App\Models\TicketTier;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class AdminTicketTierController extends BaseApiController
{
    /**
     * List all ticket tiers for a specific event.
     */
    public function index(Event $event): JsonResponse
    {
        $tiers = $event->ticketTiers()
            ->orderBy('sort_order')
            ->get();

        return $this->successResponse(
            TicketTierResource::collection($tiers),
            'Event ticket tiers retrieved successfully'
        );
    }

    /**
     * Create a new ticket tier for an event.
     */
    public function store(StoreTicketTierRequest $request, Event $event): JsonResponse
    {
        $tier = $event->ticketTiers()->create($request->validated());

        return $this->successResponse(
            new TicketTierResource($tier),
            'Ticket tier created successfully',
            201
        );
    }

    /**
     * Update an existing ticket tier.
     */
    public function update(UpdateTicketTierRequest $request, TicketTier $tier): JsonResponse
    {
        $tier->update($request->validated());

        return $this->successResponse(
            new TicketTierResource($tier->fresh()),
            'Ticket tier updated successfully'
        );
    }

    /**
     * Delete a ticket tier if no active bookings exist.
     *
     * @throws ValidationException
     */
    public function destroy(TicketTier $tier): JsonResponse
    {
        $hasActiveBookings = BookingItem::where('ticket_tier_id', $tier->id)
            ->whereHas('booking', function ($q) {
                $q->whereIn('status', [BookingStatus::CONFIRMED->value, BookingStatus::PENDING->value]);
            })
            ->exists();

        if ($hasActiveBookings) {
            throw ValidationException::withMessages([
                'tier' => ['Cannot delete this ticket tier because it has active reservations or confirmed bookings.'],
            ]);
        }

        $tier->delete();

        return $this->successResponse(null, 'Ticket tier deleted successfully');
    }
}
