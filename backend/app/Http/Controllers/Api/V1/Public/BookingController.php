<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\EventStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Bookings\StoreBookingRequest;
use App\Http\Resources\BookingResource;
use App\Http\Resources\TicketTierResource;
use App\Models\Booking;
use App\Models\Event;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends BaseApiController
{

    public function ticketTiers(string $slug): JsonResponse
    {
        $event = Event::where('slug', $slug)
            ->where('status', EventStatus::Published->value)
            ->firstOrFail();

        $tiers = $event->ticketTiers()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return $this->successResponse(
            TicketTierResource::collection($tiers),
            'Available ticket tiers retrieved successfully'
        );
    }

    public function store(StoreBookingRequest $request, BookingService $bookingService): JsonResponse
    {
        $booking = $bookingService->createBooking(
            $request->validated(),
            $request->user('sanctum')
        );

        return $this->successResponse(
            new BookingResource($booking),
            'Booking reservation created successfully',
            201
        );
    }

    public function show(string $bookingNumber): JsonResponse
    {
        $booking = Booking::with(['event', 'items.ticketTier'])
            ->where('booking_number', $bookingNumber)
            ->firstOrFail();

        return $this->successResponse(
            new BookingResource($booking),
            'Booking details retrieved successfully'
        );
    }

    public function myBookings(Request $request): JsonResponse
    {
        $user = $request->user();

        $bookings = Booking::with(['event', 'items.ticketTier', 'tickets.ticketTier'])
            ->where(function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orWhere('customer_email', $user->email);
            })
            ->latest()
            ->get();

        return $this->successResponse(
            BookingResource::collection($bookings),
            'User bookings retrieved successfully'
        );
    }
}
