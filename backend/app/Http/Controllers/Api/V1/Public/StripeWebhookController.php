<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\PaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Donation;
use App\Models\Payment;
use App\Services\DonationService;
use App\Services\StripeService;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class StripeWebhookController extends Controller
{

    public function handle(
        Request $request,
        StripeService $stripeService,
        TicketService $ticketService,
        DonationService $donationService
    ): JsonResponse {
        $payload = $request->getContent();
        $signatureHeader = $request->header('Stripe-Signature');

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

        if ($eventType === 'checkout.session.completed') {
            $sessionId = $eventData['id'] ?? null;
            $paymentIntentId = $eventData['payment_intent'] ?? null;
            $metadata = $eventData['metadata'] ?? [];

            if (($metadata['payment_type'] ?? null) === 'donation' || ! empty($metadata['donation_id'])) {
                $donation = null;
                if (! empty($metadata['donation_id'])) {
                    $donation = Donation::find($metadata['donation_id']);
                } elseif ($sessionId) {
                    $donation = Donation::where('stripe_session_id', $sessionId)->first();
                }

                if ($donation) {
                    if ($donation->isCompleted()) {
                        return response()->json([
                            'received' => true,
                            'idempotent' => true,
                        ]);
                    }

                    $donationService->completeDonation($donation, $paymentIntentId, $eventData);
                }

                return response()->json(['received' => true]);
            }

            $bookingId = $metadata['booking_id'] ?? null;
            $bookingNumber = $metadata['booking_number'] ?? null;

            $payment = Payment::where('stripe_session_id', $sessionId)->first();

            // Idempotency check: if payment already succeeded, skip duplicated execution
            if ($payment && $payment->status === PaymentStatus::SUCCEEDED) {
                return response()->json([
                    'received' => true,
                    'idempotent' => true,
                ]);
            }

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

                $ticketService->issueTicketsForBooking($booking, $payment);
            }
        }

        if ($eventType === 'payment_intent.payment_failed') {
            $paymentIntentId = $eventData['id'] ?? null;
            if ($paymentIntentId) {
                Payment::where('stripe_payment_intent_id', $paymentIntentId)
                    ->update(['status' => PaymentStatus::FAILED]);

                $donation = Donation::where('stripe_payment_intent_id', $paymentIntentId)->first();
                if ($donation) {
                    $donationService->markFailed($donation, $eventData);
                }
            }
        }

        return response()->json(['received' => true]);
    }
}
