<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ZeffyService
{
    protected string $apiKey;
    protected string $webhookSecret;
    protected string $donationFormUrl;
    protected string $defaultCurrency;
    protected string $apiBaseUrl;

    public function __construct()
    {
        $this->apiKey = (string) config('services.zeffy.api_key', '');
        $this->webhookSecret = (string) config('services.zeffy.webhook_secret', '');
        $this->donationFormUrl = (string) config('services.zeffy.donation_form_url', '');
        $this->defaultCurrency = strtoupper((string) config('services.zeffy.default_currency', 'CAD'));
        $this->apiBaseUrl = rtrim((string) config('services.zeffy.api_base_url', 'https://api.zeffy.com/v1'), '/');
    }

    public function usesRealZeffy(): bool
    {
        return ! app()->runningUnitTests()
            && ! empty($this->apiKey)
            && ! str_contains($this->apiKey, 'sample_');
    }

    public function getDonationFormUrl(): ?string
    {
        $setting = SiteSetting::where('key', 'zeffy_donation_form_url')->first();
        if ($setting) {
            $val = $setting->getLocalizedValue();
            if (is_string($val) && trim($val) !== '') {
                return trim($val);
            }
        }

        return $this->donationFormUrl !== '' ? $this->donationFormUrl : null;
    }

    public function getDefaultCurrency(): string
    {
        $setting = SiteSetting::where('key', 'default_currency')->first();
        if ($setting) {
            $val = $setting->getLocalizedValue();
            if (is_string($val) && strlen(trim($val)) === 3) {
                return strtoupper(trim($val));
            }
        }

        return $this->defaultCurrency ?: 'CAD';
    }

    public function getPaymentProvider(): string
    {
        $setting = SiteSetting::where('key', 'payment_provider')->first();
        if ($setting) {
            $val = $setting->getLocalizedValue();
            if (is_string($val) && in_array(strtolower(trim($val)), ['zeffy', 'stripe'], true)) {
                return strtolower(trim($val));
            }
        }

        return 'zeffy';
    }

    /**
     * Verify Zeffy webhook authenticity via HMAC-SHA256 signature header
     * or shared webhook secret header.
     */
    public function verifyWebhookSignature(
        string $payload,
        ?string $signatureHeader,
        ?string $secretHeader = null,
        ?string $secret = null
    ): bool {
        $secret = $secret !== null ? $secret : $this->webhookSecret;

        if (empty($secret)) {
            return false;
        }

        if (! empty($secretHeader)) {
            $cleanSecret = str_starts_with($secretHeader, 'Bearer ')
                ? substr($secretHeader, 7)
                : $secretHeader;

            if (hash_equals($secret, trim($cleanSecret))) {
                return true;
            }
        }

        if (empty($signatureHeader)) {
            return false;
        }

        $candidate = trim($signatureHeader);
        if (str_starts_with($candidate, 'sha256=')) {
            $candidate = substr($candidate, 7);
        }

        $expectedHex = hash_hmac('sha256', $payload, $secret);

        return hash_equals($expectedHex, strtolower($candidate));
    }

    public function fetchPaymentDetails(string $paymentId): ?array
    {
        if (! $this->usesRealZeffy()) {
            return null;
        }

        try {
            $response = Http::withToken($this->apiKey)
                ->timeout(15)
                ->get("{$this->apiBaseUrl}/payments/{$paymentId}");

            if ($response->failed()) {
                Log::warning('Zeffy API payment lookup failed', [
                    'payment_id' => $paymentId,
                    'status' => $response->status(),
                ]);

                return null;
            }

            return $response->json();
        } catch (\Throwable $e) {
            Log::warning('Zeffy API request error: ' . $e->getMessage());

            return null;
        }
    }
}
