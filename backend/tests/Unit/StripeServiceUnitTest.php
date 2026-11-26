<?php

namespace Tests\Unit;

use App\Models\Booking;
use App\Models\Donation;
use App\Services\StripeService;
use InvalidArgumentException;
use Tests\TestCase;

class StripeServiceUnitTest extends TestCase
{
    public function test_webhook_signature_verification_accepts_valid_and_rejects_tampered_or_expired(): void
    {
        $service = new StripeService();
        $secret = 'whsec_unit_test_secret';
        $payload = json_encode(['id' => 'evt_1', 'type' => 'checkout.session.completed']);

        $validSig = $service->generateTestSignature($payload, $secret, time());
        $this->assertTrue($service->verifyWebhookSignature($payload, $validSig, $secret));

        $this->assertFalse($service->verifyWebhookSignature($payload . ' ', $validSig, $secret));

        $this->assertFalse($service->verifyWebhookSignature($payload, '', $secret));
        $this->assertFalse($service->verifyWebhookSignature($payload, $validSig, ''));

        // Expired timestamp (> 600s tolerance)
        $expiredSig = $service->generateTestSignature($payload, $secret, time() - 700);
        $this->assertFalse($service->verifyWebhookSignature($payload, $expiredSig, $secret));
    }

    public function test_create_checkout_session_rejects_non_positive_amounts(): void
    {
        $service = new StripeService();

        $booking = new Booking(['total_amount' => 0, 'currency' => 'USD']);
        $this->expectException(InvalidArgumentException::class);
        $service->createCheckoutSession($booking, 'http://localhost/s', 'http://localhost/c');
    }

    public function test_create_donation_checkout_session_rejects_non_positive_amounts(): void
    {
        $service = new StripeService();

        $donation = new Donation(['amount' => -10, 'currency' => 'USD']);
        $this->expectException(InvalidArgumentException::class);
        $service->createDonationCheckoutSession($donation, 'http://localhost/s', 'http://localhost/c');
    }
}
