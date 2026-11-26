<?php

namespace Tests\Feature\Api;

use App\Enums\DonationStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\DonationReceiptMail;
use App\Models\Donation;
use App\Models\User;
use App\Services\StripeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DonationSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_fetch_donation_config(): void
    {
        $response = $this->getJson('/api/v1/donations/config');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.currency', 'USD')
            ->assertJsonStructure([
                'data' => ['enabled', 'currency', 'min_amount', 'max_amount', 'preset_amounts'],
            ]);
    }

    public function test_donation_checkout_validates_amount_and_required_fields(): void
    {
        $response = $this->postJson('/api/v1/donations/checkout', [
            'donor_name' => '',
            'donor_email' => 'not-an-email',
            'amount' => 0,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['donor_name', 'donor_email', 'amount']);
    }

    public function test_donation_checkout_is_idempotent_with_same_idempotency_key(): void
    {
        $payload = [
            'donor_name' => 'Amina Khalil',
            'donor_email' => 'amina@example.com',
            'amount' => 75,
            'is_anonymous' => true,
            'message' => 'Keep inspiring!',
            'idempotency_key' => 'idem-don-12345',
        ];

        $first = $this->postJson('/api/v1/donations/checkout', $payload);
        $second = $this->postJson('/api/v1/donations/checkout', $payload);

        $first->assertStatus(201);
        $second->assertStatus(201);

        $this->assertEquals(
            $first->json('data.session_id'),
            $second->json('data.session_id')
        );
        $this->assertDatabaseCount('donations', 1);
    }

    public function test_stripe_webhook_completes_donation_idempotently_and_queues_receipt(): void
    {
        Mail::fake();
        config(['services.stripe.webhook_secret' => 'whsec_test_donation_secret']);

        $checkout = $this->postJson('/api/v1/donations/checkout', [
            'donor_name' => 'Sara Mansour',
            'donor_email' => 'sara@example.com',
            'amount' => 100,
            'is_anonymous' => true,
        ])->assertStatus(201);

        $sessionId = $checkout->json('data.session_id');
        $donationNumber = $checkout->json('data.donation.donation_number');
        $donation = Donation::where('donation_number', $donationNumber)->firstOrFail();

        $webhookPayload = json_encode([
            'id' => 'evt_don_test_1',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => $sessionId,
                    'payment_intent' => 'pi_don_test_999',
                    'metadata' => [
                        'payment_type' => 'donation',
                        'donation_id' => (string) $donation->id,
                        'donation_number' => $donation->donation_number,
                    ],
                ],
            ],
        ]);

        $this->postJson('/api/v1/webhooks/stripe', json_decode($webhookPayload, true), [
            'Stripe-Signature' => 't=12345,v1=invalid',
        ])->assertStatus(400);

        $stripeService = app(StripeService::class);
        $signature = $stripeService->generateTestSignature($webhookPayload, 'whsec_test_donation_secret');

        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => $signature,
        ], $webhookPayload)->assertStatus(200)->assertJsonPath('received', true);

        $donation->refresh();
        $this->assertEquals(DonationStatus::COMPLETED, $donation->status);
        $this->assertNotNull($donation->completed_at);

        Mail::assertQueued(DonationReceiptMail::class, 1);

        // 3. Duplicate webhook delivery must be idempotent
        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => $signature,
        ], $webhookPayload)->assertStatus(200)->assertJsonPath('idempotent', true);

        Mail::assertQueued(DonationReceiptMail::class, 1);

        $this->getJson("/api/v1/donations/receipt/{$donation->donation_number}")
            ->assertStatus(200)
            ->assertJsonPath('data.donor_name', 'Anonymous');
    }

    public function test_admin_donations_endpoints_enforce_rbac_and_return_stats(): void
    {
        Mail::fake();

        Donation::create([
            'donation_number' => 'DON-2026-TEST01',
            'donor_name' => 'Layla Test',
            'donor_email' => 'layla@example.com',
            'amount' => 150,
            'currency' => 'USD',
            'payment_method' => 'stripe',
            'status' => DonationStatus::COMPLETED,
            'completed_at' => now(),
        ]);

        $visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($visitor);
        $this->getJson('/api/v1/admin/donations')->assertStatus(403);

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);
        $res = $this->getJson('/api/v1/admin/donations');

        $res->assertStatus(200)
            ->assertJsonPath('data.stats.total_amount', 150)
            ->assertJsonPath('data.stats.completed_count', 1)
            ->assertJsonPath('data.donations.0.donor_name', 'Layla Test');

        $donationId = $res->json('data.donations.0.id');
        $this->postJson("/api/v1/admin/donations/{$donationId}/resend-receipt")
            ->assertStatus(200);

        Mail::assertQueued(DonationReceiptMail::class, 1);
    }
}
