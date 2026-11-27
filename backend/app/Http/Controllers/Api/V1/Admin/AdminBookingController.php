<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\BookingStatus;
use App\Enums\TicketStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Bookings\GrantComplimentaryTicketRequest;
use App\Http\Requests\Bookings\UpdateBookingStatusRequest;
use App\Http\Resources\BookingResource;
use App\Models\Booking;
use App\Services\BookingService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBookingController extends BaseApiController
{

    public function index(Request $request): JsonResponse
    {
        $query = Booking::with(['event', 'items.ticketTier', 'grantedBy'])->latest();

        if ($request->filled('event_id')) {
            $query->where('event_id', $request->integer('event_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->has('is_complimentary') && $request->input('is_complimentary') !== '' && $request->input('is_complimentary') !== null) {
            $query->where('is_complimentary', filter_var($request->input('is_complimentary'), FILTER_VALIDATE_BOOLEAN));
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
            'complimentary' => Booking::where('is_complimentary', true)->count(),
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

    public function show(Booking $booking): JsonResponse
    {
        $booking->load(['event', 'items.ticketTier', 'tickets.ticketTier', 'user', 'grantedBy']);

        return $this->successResponse(
            new BookingResource($booking),
            'Booking details retrieved successfully'
        );
    }

    public function grantComplimentary(
        GrantComplimentaryTicketRequest $request,
        BookingService $bookingService,
        TicketService $ticketService
    ): JsonResponse {
        $validated = $request->validated();
        $sendEmail = array_key_exists('send_email', $validated) ? (bool) $validated['send_email'] : true;

        $booking = $bookingService->createComplimentaryBooking($validated, $request->user());
        $ticketService->issueTicketsForBooking($booking, null, $sendEmail);

        $booking->load(['event', 'items.ticketTier', 'tickets.ticketTier', 'grantedBy']);

        return $this->successResponse(
            new BookingResource($booking),
            'Complimentary tickets granted successfully',
            201
        );
    }

    public function updateStatus(
        UpdateBookingStatusRequest $request,
        Booking $booking,
        BookingService $bookingService,
        TicketService $ticketService
    ): JsonResponse {
        $newStatus = BookingStatus::from($request->validated('status'));
        $notes = $request->validated('notes');

        $updatedBooking = match ($newStatus) {
            BookingStatus::CONFIRMED => $bookingService->confirmBooking($booking),
            BookingStatus::CANCELLED => tap($bookingService->cancelBooking($booking, $notes), function ($b) use ($ticketService) {
                $ticketService->cancelTicketsForBooking($b, TicketStatus::CANCELLED);
            }),
            default => tap($booking, function ($b) use ($newStatus, $notes) {
                $b->update([
                    'status' => $newStatus,
                    'notes' => $notes ?: $b->notes,
                ]);
            })->fresh(['event', 'items.ticketTier', 'grantedBy']),
        };

        return $this->successResponse(
            new BookingResource($updatedBooking),
            'Booking status updated successfully'
        );
    }
}
