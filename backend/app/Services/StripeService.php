<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Donation;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use InvalidArgumentException;
use RuntimeException;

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

    public function usesRealStripe(): bool
    {
        return ! app()->runningUnitTests()
            && ! empty($this->secretKey)
            && ! str_contains($this->secretKey, 'sample_')
            && (str_starts_with($this->secretKey, 'sk_live_') || str_starts_with($this->secretKey, 'sk_test_'));
    }

    public function createCheckoutSession(Booking $booking, string $successUrl, string $cancelUrl): array
    {
        if ($booking->total_amount <= 0) {
            throw new InvalidArgumentException('Cannot initiate payment for zero-amount booking.');
        }

        $lineItems = [];
        foreach ($booking->items as $item) {
            $lineItems[] = [
                'name' => $item->ticketTier?->name_en ?: 'Event Ticket',
                'amount' => (int) round($item->unit_price * 100),
                'currency' => strtolower($booking->currency),
                'quantity' => $item->quantity,
            ];
        }

        $metadata = [
            'booking_id' => (string) $booking->id,
            'booking_number' => $booking->booking_number,
            'customer_email' => $booking->customer_email,
        ];

        if ($this->usesRealStripe()) {
            $stripeLineItems = array_map(fn (array $item) => [
                'price_data' => [
                    'currency' => $item['currency'],
                    'unit_amount' => $item['amount'],
                    'product_data' => [
                        'name' => $item['name'],
                    ],
                ],
                'quantity' => $item['quantity'],
            ], $lineItems);

            $session = $this->createStripeSessionRequest([
                'mode' => 'payment',
                'success_url' => $successUrl,
                'cancel_url' => $cancelUrl,
                'customer_email' => $booking->customer_email,
                'client_reference_id' => $booking->booking_number,
                'line_items' => $stripeLineItems,
                'metadata' => $metadata,
            ]);

            return [
                'session_id' => $session['id'],
                'payment_intent_id' => $session['payment_intent'] ?? null,
                'checkout_url' => $session['url'],
                'line_items' => $lineItems,
                'amount_total' => (int) round($booking->total_amount * 100),
                'currency' => strtolower($booking->currency),
                'metadata' => $metadata,
            ];
        }

        $sessionId = 'cs_test_' . Str::random(24);
        $paymentIntentId = 'pi_test_' . Str::random(24);
        $frontendUrl = rtrim(config('app.frontend_url', 'http://localhost:5173'), '/');
        $checkoutUrl = "{$frontendUrl}/checkout/mock-stripe?session_id={$sessionId}&booking_number={$booking->booking_number}";

        return [
            'session_id' => $sessionId,
            'payment_intent_id' => $paymentIntentId,
            'checkout_url' => $checkoutUrl,
            'line_items' => $lineItems,
            'amount_total' => (int) round($booking->total_amount * 100),
            'currency' => strtolower($booking->currency),
            'metadata' => $metadata,
        ];
    }

    public function createDonationCheckoutSession(Donation $donation, string $successUrl, string $cancelUrl): array
    {
        if ($donation->amount <= 0) {
            throw new InvalidArgumentException('Cannot initiate payment for non-positive donation amount.');
        }

        $metadata = [
            'payment_type' => 'donation',
            'donation_id' => (string) $donation->id,
            'donation_number' => $donation->donation_number,
            'donor_email' => $donation->donor_email,
        ];

        if ($this->usesRealStripe()) {
            $session = $this->createStripeSessionRequest([
                'mode' => 'payment',
                'success_url' => $successUrl,
                'cancel_url' => $cancelUrl,
                'customer_email' => $donation->donor_email,
                'client_reference_id' => $donation->donation_number,
                'line_items' => [
                    [
                        'price_data' => [
                            'currency' => strtolower($donation->currency),
                            'unit_amount' => (int) round($donation->amount * 100),
                            'product_data' => [
                                'name' => 'Hijabi Talks Donation',
                            ],
                        ],
                        'quantity' => 1,
                    ],
                ],
                'metadata' => $metadata,
            ]);

            return [
                'session_id' => $session['id'],
                'payment_intent_id' => $session['payment_intent'] ?? null,
                'checkout_url' => $session['url'],
                'success_url' => $successUrl,
                'cancel_url' => $cancelUrl,
                'amount_total' => (int) round($donation->amount * 100),
                'currency' => strtolower($donation->currency),
                'metadata' => $metadata,
            ];
        }

        $sessionId = 'cs_don_' . Str::random(24);
        $paymentIntentId = 'pi_don_' . Str::random(24);
        $frontendUrl = rtrim(config('app.frontend_url', 'http://localhost:5173'), '/');
        $checkoutUrl = "{$frontendUrl}/checkout/mock-stripe?session_id={$sessionId}&type=donation&donation_number={$donation->donation_number}";

        return [
            'session_id' => $sessionId,
            'payment_intent_id' => $paymentIntentId,
            'checkout_url' => $checkoutUrl,
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'amount_total' => (int) round($donation->amount * 100),
            'currency' => strtolower($donation->currency),
            'metadata' => $metadata,
        ];
    }

    protected function createStripeSessionRequest(array $payload): array
    {
        $response = Http::withBasicAuth($this->secretKey, '')
            ->asForm()
            ->timeout(15)
            ->post('https://api.stripe.com/v1/checkout/sessions', $payload);

        if ($response->failed()) {
            $message = $response->json('error.message') ?: 'Stripe Checkout session creation failed.';
            throw new RuntimeException($message);
        }

        return $response->json();
    }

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

    public function generateTestSignature(string $payload, ?string $secret = null, ?int $timestamp = null): string
    {
        $secret = $secret ?: $this->webhookSecret;
        $timestamp = $timestamp ?: time();
        $signedPayload = "{$timestamp}.{$payload}";
        $signature = hash_hmac('sha256', $signedPayload, $secret);

        return "t={$timestamp},v1={$signature}";
    }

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
