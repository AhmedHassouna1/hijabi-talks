<?php

namespace Tests\Feature\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\DonationStatus;
use App\Enums\EventStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\DonationReceiptMail;
use App\Models\Booking;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Payment;
use App\Models\Ticket;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ZeffyIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_donations_config_returns_zeffy_provider_and_cad_currency(): void
    {
        $response = $this->getJson('/api/v1/donations/config');

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.provider', 'zeffy')
            ->assertJsonPath('data.receipt_provider', 'zeffy')
            ->assertJsonPath('data.currency', 'CAD');
    }

    public function test_zeffy_webhook_rejects_invalid_or_missing_signature(): void
    {
        Config::set('services.zeffy.webhook_secret', 'zeffy_test_secret_123');

        $payload = json_encode([
            'event' => 'payment.completed',
            'data' => [
                'id' => 'zf_tx_invalid_1',
                'amount' => 50,
                'currency' => 'CAD',
                'email' => 'donor@example.com',
                'name' => 'Test Donor',
            ],
        ]);

        $this->postJson('/api/v1/webhooks/zeffy', json_decode($payload, true))
            ->assertStatus(401);

        $this->call('POST', '/api/v1/webhooks/zeffy', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_ZEFFY_SIGNATURE' => 'invalid_signature',
        ], $payload)->assertStatus(401);
    }

    public function test_zeffy_webhook_syncs_donation_idempotently_without_sending_duplicate_receipt(): void
    {
        Mail::fake();
        $secret = 'zeffy_test_secret_123';
        Config::set('services.zeffy.webhook_secret', $secret);

        $payloadArray = [
            'event' => 'payment.completed',
            'data' => [
                'id' => 'zf_don_998877',
                'payment_type' => 'donation',
                'amount' => 100.00,
                'currency' => 'CAD',
                'name' => 'Amina Canada',
                'email' => 'amina@example.ca',
                'message' => 'Supporting Hijabi Talks',
            ],
        ];
        $payload = json_encode($payloadArray);
        $signature = hash_hmac('sha256', $payload, $secret);

        $res1 = $this->call('POST', '/api/v1/webhooks/zeffy', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_ZEFFY_SIGNATURE' => $signature,
        ], $payload);

        $res1->assertOk()
            ->assertJsonPath('received', true)
            ->assertJsonPath('type', 'donation');

        $this->assertDatabaseHas('donations', [
            'external_transaction_id' => 'zf_don_998877',
            'donor_email' => 'amina@example.ca',
            'amount' => 100.00,
            'currency' => 'CAD',
            'payment_method' => 'zeffy',
            'provider' => 'zeffy',
            'receipt_provider' => 'zeffy',
            'status' => DonationStatus::COMPLETED->value,
        ]);

        // Tax receipt is handled by Zeffy only
        Mail::assertNotSent(DonationReceiptMail::class);

        // Idempotency: sending the same webhook again does not duplicate
        $res2 = $this->call('POST', '/api/v1/webhooks/zeffy', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_ZEFFY_SIGNATURE' => $signature,
        ], $payload);

        $res2->assertOk()
            ->assertJsonPath('received', true)
            ->assertJsonPath('idempotent', true);

        $this->assertSame(1, Donation::where('external_transaction_id', 'zf_don_998877')->count());
    }

    public function test_zeffy_webhook_syncs_ticket_purchase_issues_qr_tickets_and_works_with_gate_scanner(): void
    {
        Mail::fake();
        $secret = 'zeffy_test_secret_123';
        Config::set('services.zeffy.webhook_secret', $secret);

        $event = Event::create([
            'title_ar' => 'فعالية تورونتو',
            'title_en' => 'Toronto Summit',
            'description_ar' => 'وصف الفعالية',
            'description_en' => 'Event description',
            'category' => 'conference',
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'تورونتو',
            'location_name_en' => 'Toronto Hall',
            'start_date' => now()->addDays(10),
            'end_date' => now()->addDays(10)->addHours(4),
            'capacity' => 200,
            'currency' => 'CAD',
            'zeffy_campaign_id' => 'camp_toronto_2026',
            'zeffy_form_url' => 'https://www.zeffy.com/en-CA/ticketing/toronto-summit',
            'status' => EventStatus::Published,
        ]);

        $tier = TicketTier::create([
            'event_id' => $event->id,
            'name_ar' => 'تذكرة عامة',
            'name_en' => 'General Admission',
            'price' => 45.00,
            'capacity' => 100,
            'max_per_order' => 10,
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $payloadArray = [
            'event' => 'payment.completed',
            'data' => [
                'id' => 'zf_tkt_554433',
                'campaign_id' => 'camp_toronto_2026',
                'amount' => 90.00,
                'currency' => 'CAD',
                'quantity' => 2,
                'name' => 'Fatima Toronto',
                'email' => 'fatima@example.ca',
                'tier_name' => 'General Admission',
            ],
        ];
        $payload = json_encode($payloadArray);

        $res = $this->call('POST', '/api/v1/webhooks/zeffy', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_WEBHOOK_SECRET' => $secret,
        ], $payload);

        $res->assertOk()
            ->assertJsonPath('received', true)
            ->assertJsonPath('type', 'ticket')
            ->assertJsonPath('tickets_issued', 2);

        $payment = Payment::where('external_transaction_id', 'zf_tkt_554433')->first();
        $this->assertNotNull($payment);
        $this->assertSame('zeffy', $payment->provider);
        $this->assertSame('CAD', $payment->currency);
        $this->assertSame(PaymentStatus::SUCCEEDED, $payment->status);

        $booking = $payment->booking;
        $this->assertSame(BookingStatus::CONFIRMED, $booking->status);
        $this->assertSame(2, $booking->total_quantity);

        $tickets = Ticket::where('booking_id', $booking->id)->get();
        $this->assertCount(2, $tickets);

        // Verify the issued QR ticket works with our Gate Scanner
        $gateUser = User::factory()->create(['role' => UserRole::TeamMember, 'status' => UserStatus::Active]);
        $this->actingAs($gateUser, 'sanctum');

        $ticket = $tickets->first();
        $this->postJson('/api/v1/checkin/verify', [
            'event_id' => $event->id,
            'ticket_code' => $ticket->ticket_code,
            'security_hash' => $ticket->security_hash,
        ])->assertOk()->assertJsonPath('success', true);
    }

    public function test_admin_can_simulate_zeffy_webhook_in_non_production_and_rbac_enforced(): void
    {
        $visitor = User::factory()->create(['role' => UserRole::Visitor, 'status' => UserStatus::Active]);
        $this->actingAs($visitor, 'sanctum');
        $this->postJson('/api/v1/admin/zeffy/simulate', [])->assertStatus(403);

        $this->app['auth']->forgetGuards();
        $admin = User::factory()->create(['role' => UserRole::Admin, 'status' => UserStatus::Active]);
        $this->actingAs($admin, 'sanctum');

        $this->postJson('/api/v1/admin/zeffy/simulate', [
            'type' => 'donation',
            'amount' => 75,
            'currency' => 'CAD',
            'name' => 'Admin Sim Donor',
            'email' => 'sim@example.ca',
        ])->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.type', 'donation');
    }
}
