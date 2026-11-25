<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Resources\BookingResource;
use App\Http\Resources\PaymentResource;
use App\Http\Resources\TicketResource;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Ticket;
use App\Services\StripeService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckoutController extends BaseApiController
{
    /**
     * Initiate a Stripe Checkout session for a pending booking.
     */
    public function createSession(Request $request, StripeService $stripeService): JsonResponse
    {
        $validated = $request->validate([
            'booking_number' => ['required', 'string', 'exists:bookings,booking_number'],
            'success_url' => ['nullable', 'url'],
            'cancel_url' => ['nullable', 'url'],
        ]);

        $booking = Booking::with(['items.ticketTier', 'event'])
            ->where('booking_number', $validated['booking_number'])
            ->firstOrFail();

        if ($booking->status !== BookingStatus::PENDING) {
            return $this->errorResponse(
                'This booking is not pending checkout (status: ' . $booking->status->value . ').',
                422
            );
        }

        if ($booking->is_expired) {
            return $this->errorResponse(
                'The 15-minute hold window for this reservation has expired. Please select tickets again.',
                422
            );
        }

        $frontendUrl = rtrim(config('app.url', 'http://localhost:5173'), '/');
        $successUrl = $validated['success_url'] ?? "{$frontendUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}";
        $cancelUrl = $validated['cancel_url'] ?? "{$frontendUrl}/checkout/cancel?booking_number={$booking->booking_number}";

        $session = $stripeService->createCheckoutSession($booking, $successUrl, $cancelUrl);

        // Record or update pending payment record
        Payment::updateOrCreate(
            ['booking_id' => $booking->id, 'status' => PaymentStatus::PENDING->value],
            [
                'payment_method' => 'stripe',
                'stripe_session_id' => $session['session_id'],
                'stripe_payment_intent_id' => $session['payment_intent_id'] ?? null,
                'amount' => $booking->total_amount,
                'currency' => $booking->currency,
                'payload' => $session,
            ]
        );

        return $this->successResponse([
            'session_id' => $session['session_id'],
            'checkout_url' => $session['checkout_url'],
            'amount' => $booking->total_amount,
            'currency' => $booking->currency,
            'booking_number' => $booking->booking_number,
        ], 'Stripe checkout session created successfully');
    }

    /**
     * Verify payment session and fetch issued tickets.
     */
    public function verifySession(string $sessionId): JsonResponse
    {
        $payment = Payment::with([
            'booking.items.ticketTier',
            'booking.tickets.ticketTier',
            'booking.event',
        ])
            ->where('stripe_session_id', $sessionId)
            ->firstOrFail();

        $booking = $payment->booking;

        return $this->successResponse([
            'payment' => new PaymentResource($payment),
            'booking' => new BookingResource($booking),
            'tickets' => TicketResource::collection($booking->tickets),
        ], 'Checkout session verification retrieved successfully');
    }

    /**
     * Complete a test mock checkout session (Sandbox helper).
     */
    public function mockComplete(Request $request, TicketService $ticketService): JsonResponse
    {
        $validated = $request->validate([
            'session_id' => ['required', 'string', 'exists:payments,stripe_session_id'],
        ]);

        $payment = Payment::where('stripe_session_id', $validated['session_id'])->firstOrFail();
        $booking = $payment->booking;

        $tickets = $ticketService->issueTicketsForBooking($booking, $payment);

        return $this->successResponse([
            'payment' => new PaymentResource($payment->fresh()),
            'booking' => new BookingResource($booking->fresh()),
            'tickets' => TicketResource::collection($tickets),
        ], 'Mock payment completed and tickets issued successfully');
    }

    /**
     * Public ticket details lookup by code.
     */
    public function ticket(string $ticketCode): JsonResponse
    {
        $ticket = Ticket::with(['ticketTier', 'booking.event'])
            ->where('ticket_code', $ticketCode)
            ->firstOrFail();

        return $this->successResponse(
            new TicketResource($ticket),
            'Ticket details retrieved successfully'
        );
    }
}
