<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Services\StripeService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StripeWebhookController extends Controller
{
    /**
     * Handle incoming signed Stripe Webhook events.
     */
    public function handle(
        Request $request,
        StripeService $stripeService,
        TicketService $ticketService
    ): JsonResponse {
        $payload = $request->getContent();
        $signatureHeader = $request->header('Stripe-Signature');

        // 1. Mandatory Webhook Signature Verification
        if (! $stripeService->verifyWebhookSignature($payload, $signatureHeader)) {
            Log::warning('Rejected Stripe webhook with invalid signature.');

            return response()->json([
                'error' => 'Invalid Stripe signature.',
            ], 400);
        }

        $event = json_decode($payload, true);
        if (! is_array($event) || empty($event['type'])) {
            return response()->json(['error' => 'Invalid event payload.'], 400);
        }

        $eventType = $event['type'];
        $eventData = $event['data']['object'] ?? [];

        Log::info("Processing Stripe webhook: {$eventType}", ['id' => $event['id'] ?? null]);

        // 2. Handle Checkout Session Completed
        if ($eventType === 'checkout.session.completed') {
            $sessionId = $eventData['id'] ?? null;
            $paymentIntentId = $eventData['payment_intent'] ?? null;
            $bookingId = $eventData['metadata']['booking_id'] ?? null;
            $bookingNumber = $eventData['metadata']['booking_number'] ?? null;

            // Find payment by session ID
            $payment = Payment::where('stripe_session_id', $sessionId)->first();

            // Idempotency check: if payment already succeeded, skip duplicated execution
            if ($payment && $payment->status === PaymentStatus::SUCCEEDED) {
                return response()->json([
                    'received' => true,
                    'idempotent' => true,
                ]);
            }

            // Find target booking
            $booking = null;
            if ($bookingId) {
                $booking = Booking::with(['items.ticketTier', 'event'])->find($bookingId);
            } elseif ($bookingNumber) {
                $booking = Booking::with(['items.ticketTier', 'event'])->where('booking_number', $bookingNumber)->first();
            } elseif ($payment) {
                $booking = $payment->booking;
            }

            if ($booking) {
                if (! $payment) {
                    $payment = Payment::create([
                        'booking_id' => $booking->id,
                        'payment_method' => 'stripe',
                        'stripe_session_id' => $sessionId,
                        'stripe_payment_intent_id' => $paymentIntentId,
                        'amount' => $booking->total_amount,
                        'currency' => $booking->currency,
                        'status' => PaymentStatus::SUCCEEDED,
                        'payload' => $eventData,
                    ]);
                } else {
                    $payment->update([
                        'stripe_payment_intent_id' => $paymentIntentId,
                        'status' => PaymentStatus::SUCCEEDED,
                        'payload' => $eventData,
                    ]);
                }

                // Issue tickets and mark booking as confirmed
                $ticketService->issueTicketsForBooking($booking, $payment);
            }
        }

        // 3. Handle Payment Intent Failed
        if ($eventType === 'payment_intent.payment_failed') {
            $paymentIntentId = $eventData['id'] ?? null;
            if ($paymentIntentId) {
                Payment::where('stripe_payment_intent_id', $paymentIntentId)
                    ->update(['status' => PaymentStatus::FAILED]);
            }
        }

        return response()->json(['received' => true]);
    }
}
