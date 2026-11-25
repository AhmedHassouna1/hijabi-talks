<?php

namespace App\Services;

use App\Models\Booking;
use Illuminate\Support\Str;
use InvalidArgumentException;

class StripeService
{
    protected string $secretKey;
    protected string $publishableKey;
    protected string $webhookSecret;

    public function __construct()
    {
        $this->secretKey = (string) config('services.stripe.secret');
        $this->publishableKey = (string) config('services.stripe.key');
        $this->webhookSecret = (string) config('services.stripe.webhook_secret');
    }

    /**
     * Create a Stripe Checkout Session for a booking.
     */
    public function createCheckoutSession(Booking $booking, string $successUrl, string $cancelUrl): array
    {
        if ($booking->total_amount <= 0) {
            throw new InvalidArgumentException('Cannot initiate payment for zero-amount booking.');
        }

        $sessionId = 'cs_test_' . Str::random(24);
        $paymentIntentId = 'pi_test_' . Str::random(24);

        // Build line items
        $lineItems = [];
        foreach ($booking->items as $item) {
            $lineItems[] = [
                'name' => $item->ticketTier?->name_en ?: 'Event Ticket',
                'amount' => (int) round($item->unit_price * 100), // cents
                'currency' => strtolower($booking->currency),
                'quantity' => $item->quantity,
            ];
        }

        // Standard Stripe checkout URL for test/sandbox redirect
        $frontendUrl = rtrim(config('app.url', 'http://localhost:5173'), '/');
        // If testing locally or frontend port is 5173
        $checkoutUrl = "{$frontendUrl}/checkout/mock-stripe?session_id={$sessionId}&booking_number={$booking->booking_number}";

        return [
            'session_id' => $sessionId,
            'payment_intent_id' => $paymentIntentId,
            'checkout_url' => $checkoutUrl,
            'line_items' => $lineItems,
            'amount_total' => (int) round($booking->total_amount * 100),
            'currency' => strtolower($booking->currency),
            'metadata' => [
                'booking_id' => (string) $booking->id,
                'booking_number' => $booking->booking_number,
                'customer_email' => $booking->customer_email,
            ],
        ];
    }

    /**
     * Verify Stripe Webhook Signature with HMAC-SHA256 standard algorithm.
     */
    public function verifyWebhookSignature(string $payload, ?string $signatureHeader, ?string $secret = null): bool
    {
        $secret = $secret ?: $this->webhookSecret;

        if (empty($signatureHeader) || empty($secret)) {
            return false;
        }

        $timestamp = null;
        $signatures = [];

        foreach (explode(',', $signatureHeader) as $part) {
            $sub = explode('=', trim($part), 2);
            if (count($sub) === 2) {
                if ($sub[0] === 't') {
                    $timestamp = $sub[1];
                } elseif ($sub[0] === 'v1') {
                    $signatures[] = $sub[1];
                }
            }
        }

        if (! $timestamp || empty($signatures)) {
            return false;
        }

        // Check if timestamp is older than 10 minutes (tolerance)
        if (abs(time() - (int) $timestamp) > 600) {
            return false;
        }

        $signedPayload = "{$timestamp}.{$payload}";
        $expectedSignature = hash_hmac('sha256', $signedPayload, $secret);

        foreach ($signatures as $signature) {
            if (hash_equals($expectedSignature, $signature)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Generate a valid test signature for unit/feature tests.
     */
    public function generateTestSignature(string $payload, ?string $secret = null, ?int $timestamp = null): string
    {
        $secret = $secret ?: $this->webhookSecret;
        $timestamp = $timestamp ?: time();
        $signedPayload = "{$timestamp}.{$payload}";
        $signature = hash_hmac('sha256', $signedPayload, $secret);

        return "t={$timestamp},v1={$signature}";
    }

    /**
     * Construct and parse verified event payload.
     */
    public function constructEvent(string $payload, string $signatureHeader): array
    {
        if (! $this->verifyWebhookSignature($payload, $signatureHeader)) {
            throw new InvalidArgumentException('Invalid Stripe webhook signature.');
        }

        $decoded = json_decode($payload, true);
        if (! is_array($decoded)) {
            throw new InvalidArgumentException('Malformed JSON payload in webhook.');
        }

        return $decoded;
    }
}
