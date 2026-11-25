<?php

namespace Tests\Feature\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\PaymentStatus;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Event;
use App\Models\Payment;
use App\Models\Ticket;
use App\Models\TicketTier;
use App\Models\User;
use App\Services\StripeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class StripePaymentTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $visitor;
    protected Event $event;
    protected TicketTier $tier;
    protected Booking $booking;
    protected StripeService $stripeService;

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();

        $this->stripeService = app(StripeService::class);

        $this->admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $this->visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $this->event = Event::create([
            'slug' => 'conference-2026',
            'title_ar' => 'مؤتمر 2026',
            'title_en' => 'Conference 2026',
            'description_ar' => 'وصف',
            'description_en' => 'Description',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => now()->addDays(15),
            'end_date' => now()->addDays(17),
            'capacity' => 100,
            'status' => EventStatus::Published,
        ]);

        $this->tier = TicketTier::create([
            'event_id' => $this->event->id,
            'name_ar' => 'تذكرة قياسية',
            'name_en' => 'Standard Ticket',
            'price' => 150.00,
            'capacity' => 50,
            'max_per_order' => 5,
            'is_active' => true,
        ]);

        $this->booking = Booking::create([
            'event_id' => $this->event->id,
            'customer_name' => 'أسماء المنصور',
            'customer_email' => 'asma@example.com',
            'customer_phone' => '+966501234567',
            'total_quantity' => 2,
            'total_amount' => 300.00,
            'currency' => 'USD',
            'status' => BookingStatus::PENDING,
            'expires_at' => now()->addMinutes(15),
        ]);

        BookingItem::create([
            'booking_id' => $this->booking->id,
            'ticket_tier_id' => $this->tier->id,
            'quantity' => 2,
            'unit_price' => 150.00,
            'subtotal' => 300.00,
            'attendee_details' => [
                ['name' => 'أسماء المنصور', 'email' => 'asma@example.com'],
                ['name' => 'ريم المنصور', 'email' => 'reem@example.com'],
            ],
        ]);
    }

    public function test_guest_can_create_stripe_checkout_session(): void
    {
        $response = $this->postJson('/api/v1/checkout/session', [
            'booking_number' => $this->booking->booking_number,
        ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'data' => [
                    'session_id',
                    'checkout_url',
                    'amount',
                    'currency',
                    'booking_number',
                ],
            ]);

        $sessionId = $response->json('data.session_id');

        $this->assertDatabaseHas('payments', [
            'booking_id' => $this->booking->id,
            'stripe_session_id' => $sessionId,
            'status' => PaymentStatus::PENDING->value,
            'amount' => 300.00,
        ]);
    }

    public function test_checkout_session_creation_fails_for_expired_or_confirmed_booking(): void
    {
        // 1. Expired booking
        $this->booking->update(['expires_at' => now()->subMinute()]);

        $response = $this->postJson('/api/v1/checkout/session', [
            'booking_number' => $this->booking->booking_number,
        ]);
        $response->assertStatus(422);

        // 2. Confirmed booking
        $this->booking->update([
            'status' => BookingStatus::CONFIRMED,
            'expires_at' => null,
        ]);

        $response2 = $this->postJson('/api/v1/checkout/session', [
            'booking_number' => $this->booking->booking_number,
        ]);
        $response2->assertStatus(422);
    }

    public function test_stripe_webhook_rejects_missing_or_invalid_signature(): void
    {
        $payload = json_encode(['type' => 'checkout.session.completed']);

        // Missing signature
        $this->postJson('/api/v1/webhooks/stripe', [], ['Stripe-Signature' => ''])
            ->assertStatus(400);

        // Invalid signature
        $this->postJson('/api/v1/webhooks/stripe', [], ['Stripe-Signature' => 't=123,v1=invalid_hash'])
            ->assertStatus(400);
    }

    public function test_stripe_webhook_processes_completed_checkout_and_issues_tickets(): void
    {
        $sessionId = 'cs_test_sample_' . time();
        Payment::create([
            'booking_id' => $this->booking->id,
            'payment_method' => 'stripe',
            'stripe_session_id' => $sessionId,
            'amount' => 300.00,
            'currency' => 'USD',
            'status' => PaymentStatus::PENDING,
        ]);

        $eventPayload = [
            'id' => 'evt_test_123',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => $sessionId,
                    'payment_intent' => 'pi_test_999',
                    'amount_total' => 30000,
                    'currency' => 'usd',
                    'metadata' => [
                        'booking_id' => (string) $this->booking->id,
                        'booking_number' => $this->booking->booking_number,
                    ],
                ],
            ],
        ];

        $rawBody = json_encode($eventPayload);
        $signature = $this->stripeService->generateTestSignature($rawBody);

        $response = $this->call(
            'POST',
            '/api/v1/webhooks/stripe',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_STRIPE_SIGNATURE' => $signature,
            ],
            $rawBody
        );

        $response->assertStatus(200)
            ->assertJson(['received' => true]);

        // Assert booking confirmed
        $this->assertEquals(BookingStatus::CONFIRMED, $this->booking->fresh()->status);
        $this->assertNull($this->booking->fresh()->expires_at);

        // Assert payment succeeded
        $this->assertDatabaseHas('payments', [
            'stripe_session_id' => $sessionId,
            'status' => PaymentStatus::SUCCEEDED->value,
            'stripe_payment_intent_id' => 'pi_test_999',
        ]);

        // Assert 2 tickets issued for the 2 quantities
        $this->assertEquals(2, Ticket::where('booking_id', $this->booking->id)->count());
        $this->assertDatabaseHas('tickets', [
            'booking_id' => $this->booking->id,
            'attendee_name' => 'أسماء المنصور',
            'status' => TicketStatus::VALID->value,
        ]);
        $this->assertDatabaseHas('tickets', [
            'booking_id' => $this->booking->id,
            'attendee_name' => 'ريم المنصور',
            'status' => TicketStatus::VALID->value,
        ]);
    }

    public function test_stripe_webhook_is_strictly_idempotent(): void
    {
        $sessionId = 'cs_test_idempotent_' . time();
        $payment = Payment::create([
            'booking_id' => $this->booking->id,
            'payment_method' => 'stripe',
            'stripe_session_id' => $sessionId,
            'amount' => 300.00,
            'currency' => 'USD',
            'status' => PaymentStatus::PENDING,
        ]);

        $eventPayload = [
            'id' => 'evt_test_duplicate',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => $sessionId,
                    'payment_intent' => 'pi_test_idem',
                    'metadata' => [
                        'booking_id' => (string) $this->booking->id,
                    ],
                ],
            ],
        ];

        $rawBody = json_encode($eventPayload);
        $signature = $this->stripeService->generateTestSignature($rawBody);

        $headers = [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => $signature,
        ];

        // 1st delivery
        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], $headers, $rawBody)->assertStatus(200);
        $this->assertEquals(2, Ticket::where('booking_id', $this->booking->id)->count());

        // 2nd delivery of the exact same event
        $res2 = $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], $headers, $rawBody);
        $res2->assertStatus(200)
            ->assertJson(['received' => true, 'idempotent' => true]);

        // Verify count remains strictly 2!
        $this->assertEquals(2, Ticket::where('booking_id', $this->booking->id)->count());
    }

    public function test_guest_can_verify_checkout_session_and_view_ticket(): void
    {
        $sessionId = 'cs_test_verify_' . time();
        Payment::create([
            'booking_id' => $this->booking->id,
            'payment_method' => 'stripe',
            'stripe_session_id' => $sessionId,
            'amount' => 300.00,
            'currency' => 'USD',
            'status' => PaymentStatus::SUCCEEDED,
        ]);

        $ticket = Ticket::create([
            'booking_id' => $this->booking->id,
            'booking_item_id' => $this->booking->items->first()->id,
            'ticket_tier_id' => $this->tier->id,
            'attendee_name' => 'أسماء المنصور',
            'status' => TicketStatus::VALID,
        ]);

        // 1. Verify session
        $response = $this->getJson("/api/v1/checkout/verify/{$sessionId}");
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.payment.stripe_session_id', $sessionId)
            ->assertJsonCount(1, 'data.tickets');

        // 2. View ticket details by code
        $ticketRes = $this->getJson("/api/v1/tickets/{$ticket->ticket_code}");
        $ticketRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.ticket_code', $ticket->ticket_code)
            ->assertJsonPath('data.attendee_name', 'أسماء المنصور');
    }

    public function test_admin_can_list_payments_and_process_refund(): void
    {
        $payment = Payment::create([
            'booking_id' => $this->booking->id,
            'payment_method' => 'stripe',
            'stripe_session_id' => 'cs_test_refund',
            'amount' => 300.00,
            'currency' => 'USD',
            'status' => PaymentStatus::SUCCEEDED,
        ]);

        $ticket = Ticket::create([
            'booking_id' => $this->booking->id,
            'booking_item_id' => $this->booking->items->first()->id,
            'ticket_tier_id' => $this->tier->id,
            'attendee_name' => 'أسماء المنصور',
            'status' => TicketStatus::VALID,
        ]);

        // 1. Guest/Visitor blocked
        $this->actingAs($this->visitor)
            ->getJson('/api/v1/admin/payments')
            ->assertStatus(403);

        // 2. Admin lists payments
        $this->actingAs($this->admin)
            ->getJson('/api/v1/admin/payments')
            ->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.stats.succeeded_count', 1);

        // 3. Admin refunds payment
        $refundRes = $this->actingAs($this->admin)
            ->postJson("/api/v1/admin/payments/{$payment->id}/refund");

        $refundRes->assertStatus(200)
            ->assertJsonPath('data.status', 'refunded');

        $this->assertEquals(PaymentStatus::REFUNDED, $payment->fresh()->status);
        $this->assertEquals(TicketStatus::REFUNDED, $ticket->fresh()->status);
    }
}
