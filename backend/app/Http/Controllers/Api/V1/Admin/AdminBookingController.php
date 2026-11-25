<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\BookingStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Bookings\UpdateBookingStatusRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\BookingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBookingController extends BaseApiController
{
    /**
     * List bookings with search, status filter, and pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['event', 'items.ticketTier'])->latest();

        if ($request->filled('event_id')) {
            $query->where('event_id', $request->integer('event_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $search = '%' . $request->string('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('booking_number', 'like', $search)
                    ->orWhere('customer_name', 'like', $search)
                    ->orWhere('customer_email', 'like', $search)
                    ->orWhere('customer_phone', 'like', $search);
            });
        }

        $perPage = min(100, max(5, $request->integer('per_page', 15)));
        $bookings = $query->paginate($perPage);

        $stats = [
            'total' => Booking::count(),
            'confirmed' => Booking::where('status', BookingStatus::CONFIRMED->value)->count(),
            'pending' => Booking::where('status', BookingStatus::PENDING->value)->count(),
            'cancelled' => Booking::where('status', BookingStatus::CANCELLED->value)->count(),
            'total_sales' => (float) Booking::where('status', BookingStatus::CONFIRMED->value)->sum('total_amount'),
        ];

        return $this->successResponse([
            'bookings' => BookingResource::collection($bookings->items()),
            'pagination' => [
                'total' => $bookings->total(),
                'per_page' => $bookings->perPage(),
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
            ],
            'stats' => $stats,
        ], 'Bookings retrieved successfully');
    }

    /**
     * Show booking details.
     */
    public function show(Booking $booking): JsonResponse
    {
        $booking->load(['event', 'items.ticketTier', 'user']);

        return $this->successResponse(
            new BookingResource($booking),
            'Booking details retrieved successfully'
        );
    }

    /**
     * Update booking status (e.g., confirm or cancel).
     */
    public function updateStatus(
        UpdateBookingStatusRequest $request,
        Booking $booking,
        BookingService $bookingService
    ): JsonResponse {
        $newStatus = BookingStatus::from($request->validated('status'));
        $notes = $request->validated('notes');

        $updatedBooking = match ($newStatus) {
            BookingStatus::CONFIRMED => $bookingService->confirmBooking($booking),
            BookingStatus::CANCELLED => $bookingService->cancelBooking($booking, $notes),
            default => tap($booking, function ($b) use ($newStatus, $notes) {
                $b->update([
                    'status' => $newStatus,
                    'notes' => $notes ?: $b->notes,
                ]);
            })->fresh(['event', 'items.ticketTier']),
        };

        return $this->successResponse(
            new BookingResource($updatedBooking),
            'Booking status updated successfully'
        );
    }
}
