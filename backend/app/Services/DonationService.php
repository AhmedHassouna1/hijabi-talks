<?php

namespace App\Services;

use App\Enums\DonationStatus;
use App\Mail\DonationReceiptMail;
use App\Models\Donation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class DonationService
{
    public const PRESET_AMOUNTS = [10, 25, 50, 100, 250];
    public const MIN_AMOUNT = 1.00;
    public const MAX_AMOUNT = 50000.00;
    public const DEFAULT_CURRENCY = 'CAD';

    public function getPublicConfig(): array
    {
        $zeffyService = app(ZeffyService::class);

        return [
            'enabled' => true,
            'provider' => $zeffyService->getPaymentProvider(),
            'receipt_provider' => 'zeffy',
            'zeffy_donation_form_url' => $zeffyService->getDonationFormUrl(),
            'currency' => $zeffyService->getDefaultCurrency(),
            'min_amount' => self::MIN_AMOUNT,
            'max_amount' => self::MAX_AMOUNT,
            'preset_amounts' => self::PRESET_AMOUNTS,
        ];
    }

    public function initiateDonationCheckout(array $data, StripeService $stripeService): array
    {
        $idempotencyKey = $data['idempotency_key'] ?? null;

        if ($idempotencyKey) {
            $existing = Donation::where('idempotency_key', $idempotencyKey)->first();
            if ($existing && $existing->stripe_session_id) {
                return [
                    'donation' => $existing,
                    'session_id' => $existing->stripe_session_id,
                    'checkout_url' => $existing->payload['checkout_url'] ?? $this->buildFallbackCheckoutUrl($existing),
                ];
            }
        }

        return DB::transaction(function () use ($data, $idempotencyKey, $stripeService) {
            $donation = Donation::create([
                'donation_number' => $this->generateDonationNumber(),
                'donor_name' => trim((string) $data['donor_name']),
                'donor_email' => strtolower(trim((string) $data['donor_email'])),
                'donor_phone' => ! empty($data['donor_phone']) ? trim((string) $data['donor_phone']) : null,
                'is_anonymous' => (bool) ($data['is_anonymous'] ?? false),
                'message' => ! empty($data['message']) ? trim((string) $data['message']) : null,
                'amount' => round((float) $data['amount'], 2),
                'currency' => strtoupper((string) ($data['currency'] ?? self::DEFAULT_CURRENCY)),
                'payment_method' => 'stripe',
                'provider' => 'stripe',
                'receipt_provider' => 'platform',
                'status' => DonationStatus::PENDING,
                'idempotency_key' => $idempotencyKey,
            ]);

            $frontendUrl = rtrim(config('app.url', 'http://localhost:5173'), '/');
            $successUrl = $data['success_url'] ?? "{$frontendUrl}/donate/success?session_id={CHECKOUT_SESSION_ID}";
            $cancelUrl = $data['cancel_url'] ?? "{$frontendUrl}/donate/cancel?donation_number={$donation->donation_number}";

            $session = $stripeService->createDonationCheckoutSession($donation, $successUrl, $cancelUrl);

            $donation->update([
                'stripe_session_id' => $session['session_id'],
                'stripe_payment_intent_id' => $session['payment_intent_id'] ?? null,
                'payload' => $session,
            ]);

            return [
                'donation' => $donation->fresh(),
                'session_id' => $session['session_id'],
                'checkout_url' => $session['checkout_url'],
            ];
        });
    }

    public function completeDonation(
        Donation $donation,
        ?string $paymentIntentId = null,
        ?array $payload = null
    ): Donation {
        $completed = DB::transaction(function () use ($donation, $paymentIntentId, $payload) {
            $locked = Donation::lockForUpdate()->findOrFail($donation->id);

            if ($locked->isCompleted()) {
                return $locked;
            }

            $locked->update([
                'status' => DonationStatus::COMPLETED,
                'stripe_payment_intent_id' => $paymentIntentId ?: $locked->stripe_payment_intent_id,
                'payload' => $payload ?? $locked->payload,
                'completed_at' => now(),
            ]);

            return $locked->fresh();
        });

        if ($completed->receipt_sent_at === null && $completed->payment_method !== 'zeffy' && $completed->receipt_provider !== 'zeffy') {
            $this->dispatchReceiptEmail($completed);
        }

        return $completed;
    }

    public function markFailed(Donation $donation, ?array $payload = null): Donation
    {
        if ($donation->isCompleted()) {
            return $donation;
        }

        $donation->update([
            'status' => DonationStatus::FAILED,
            'payload' => $payload ?? $donation->payload,
        ]);

        return $donation->fresh();
    }

    public function dispatchReceiptEmail(Donation $donation): void
    {
        try {
            Mail::to($donation->donor_email)->queue(new DonationReceiptMail($donation));
            $donation->update(['receipt_sent_at' => now()]);
        } catch (\Throwable $e) {
            Log::error('Failed to queue donation receipt email', [
                'donation_id' => $donation->id,
                'error' => $e->getMessage(),
            ]);
        }
    }

    public function getAdminStats(): array
    {
        $completedQuery = Donation::completed();

        $totalAmount = (float) (clone $completedQuery)->sum('amount');
        $completedCount = (clone $completedQuery)->count();
        $averageAmount = $completedCount > 0 ? round($totalAmount / $completedCount, 2) : 0.0;

        $thisMonthAmount = (float) (clone $completedQuery)
            ->whereYear('completed_at', now()->year)
            ->whereMonth('completed_at', now()->month)
            ->sum('amount');

        $uniqueDonors = (clone $completedQuery)->distinct('donor_email')->count('donor_email');

        return [
            'total_amount' => $totalAmount,
            'completed_count' => $completedCount,
            'pending_count' => Donation::where('status', DonationStatus::PENDING->value)->count(),
            'failed_count' => Donation::where('status', DonationStatus::FAILED->value)->count(),
            'average_amount' => $averageAmount,
            'this_month_amount' => $thisMonthAmount,
            'unique_donors_count' => $uniqueDonors,
        ];
    }

    protected function generateDonationNumber(): string
    {
        do {
            $code = 'DON-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        } while (Donation::where('donation_number', $code)->exists());

        return $code;
    }

    protected function buildFallbackCheckoutUrl(Donation $donation): string
    {
        $frontendUrl = rtrim(config('app.url', 'http://localhost:5173'), '/');

        return "{$frontendUrl}/checkout/mock-stripe?session_id={$donation->stripe_session_id}&type=donation&donation_number={$donation->donation_number}";
    }
}
