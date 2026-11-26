<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\ApplicationReceivedMail;
use App\Mail\DonationReceiptMail;
use App\Mail\TicketIssuedMail;
use App\Models\Event;
use App\Models\Ticket;
use App\Models\User;
use App\Services\StripeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FullPlatformIntegrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_end_to_end_platform_lifecycle_across_all_modules(): void
    {
        Mail::fake();
        config(['services.stripe.webhook_secret' => 'whsec_e2e_secret']);
        $stripe = app(StripeService::class);

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $this->getJson('/api/v1/recruitment/form')->assertStatus(200);
        $appRes = $this->postJson('/api/v1/recruitment/apply', [
            'applicant_name' => 'Salma Coordinator',
            'applicant_email' => 'salma.e2e@example.com',
            'answers' => [],
        ])->assertStatus(201);

        Mail::assertQueued(ApplicationReceivedMail::class, 1);
        $appId = $appRes->json('data.id');

        Sanctum::actingAs($admin);
        $this->patchJson("/api/v1/admin/recruitment/applications/{$appId}/status", [
            'status' => 'accepted',
        ])->assertStatus(200);

        $this->postJson("/api/v1/admin/recruitment/applications/{$appId}/promote", [
            'department' => 'reception',
            'job_title_ar' => 'منسقة بوابات',
            'job_title_en' => 'Gate Coordinator',
        ])->assertStatus(200);

        $teamUser = User::where('email', 'salma.e2e@example.com')->firstOrFail();

        $eventRes = $this->postJson('/api/v1/admin/events', [
            'title_ar' => 'الملتقى السنوي',
            'title_en' => 'Annual Forum',
            'description_ar' => 'وصف الملتقى',
            'description_en' => 'Forum description',
            'category' => 'conference',
            'location_name_ar' => 'جدة',
            'location_name_en' => 'Jeddah',
            'cover_image' => 'events/forum.jpg',
            'start_date' => now()->addDays(10)->toIso8601String(),
            'end_date' => now()->addDays(10)->addHours(4)->toIso8601String(),
            'capacity' => 50,
            'status' => 'published',
        ])->assertStatus(201);

        $eventId = $eventRes->json('data.id');
        $event = Event::findOrFail($eventId);

        $tierRes = $this->postJson("/api/v1/admin/events/{$eventId}/ticket-tiers", [
            'name_ar' => 'تذكرة عامة',
            'name_en' => 'General Admission',
            'price' => 80,
            'capacity' => 50,
            'max_per_order' => 5,
            'is_active' => true,
        ])->assertStatus(201);

        $tierId = $tierRes->json('data.id');

        $this->postJson("/api/v1/admin/team/{$teamUser->id}/assign-event", [
            'event_id' => $eventId,
            'role_in_event' => 'Gate Lead',
        ])->assertStatus(200);

        $taskRes = $this->postJson('/api/v1/admin/tasks', [
            'event_id' => $eventId,
            'title' => 'Prepare QR Scanners',
            'priority' => 'high',
            'assignee_ids' => [$teamUser->id],
        ])->assertStatus(201);

        $taskId = $taskRes->json('data.id');

        Sanctum::actingAs(User::factory()->create(['role' => UserRole::Visitor]));
        $bookingRes = $this->postJson('/api/v1/bookings', [
            'event_id' => $eventId,
            'customer_name' => 'Guest Attendee',
            'customer_email' => 'guest.e2e@example.com',
            'customer_phone' => '+966500001122',
            'items' => [['ticket_tier_id' => $tierId, 'quantity' => 1]],
        ])->assertStatus(201);

        $bookingNumber = $bookingRes->json('data.booking_number');
        $sessionRes = $this->postJson('/api/v1/checkout/session', [
            'booking_number' => $bookingNumber,
        ])->assertStatus(200);

        $bookingSessionId = $sessionRes->json('data.session_id');
        $bookingWebhook = json_encode([
            'id' => 'evt_e2e_booking',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => $bookingSessionId,
                    'payment_intent' => 'pi_e2e_booking',
                    'metadata' => ['booking_number' => $bookingNumber],
                ],
            ],
        ]);

        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => $stripe->generateTestSignature($bookingWebhook, 'whsec_e2e_secret'),
        ], $bookingWebhook)->assertStatus(200);

        Mail::assertSent(TicketIssuedMail::class, 1);
        $ticket = Ticket::firstOrFail();

        $donRes = $this->postJson('/api/v1/donations/checkout', [
            'donor_name' => 'Generous Supporter',
            'donor_email' => 'supporter.e2e@example.com',
            'amount' => 120,
        ])->assertStatus(201);

        $donSessionId = $donRes->json('data.session_id');
        $donId = $donRes->json('data.donation.id');
        $donWebhook = json_encode([
            'id' => 'evt_e2e_don',
            'type' => 'checkout.session.completed',
            'data' => [
                'object' => [
                    'id' => $donSessionId,
                    'payment_intent' => 'pi_e2e_don',
                    'metadata' => ['payment_type' => 'donation', 'donation_id' => (string) $donId],
                ],
            ],
        ]);

        $this->call('POST', '/api/v1/webhooks/stripe', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_STRIPE_SIGNATURE' => $stripe->generateTestSignature($donWebhook, 'whsec_e2e_secret'),
        ], $donWebhook)->assertStatus(200);

        Mail::assertQueued(DonationReceiptMail::class, 1);

        Sanctum::actingAs($teamUser);

        $this->postJson('/api/v1/checkin/verify', [
            'ticket_code' => $ticket->ticket_code,
            'event_id' => $event->id,
        ])->assertStatus(200);

        // Single-use QR guard
        $this->postJson('/api/v1/checkin/verify', [
            'ticket_code' => $ticket->ticket_code,
            'event_id' => $event->id,
        ])->assertStatus(409);

        $this->patchJson("/api/v1/team/tasks/{$taskId}/status", [
            'status' => 'completed',
        ])->assertStatus(200);

        Sanctum::actingAs($admin);
        $this->getJson('/api/v1/admin/reports/overview')
            ->assertStatus(200)
            ->assertJsonPath('data.kpis.tickets_sold', 1)
            ->assertJsonPath('data.kpis.tickets_checked_in', 1)
            ->assertJsonPath('data.kpis.attendance_rate', 100)
            ->assertJsonPath('data.kpis.ticket_revenue', 80)
            ->assertJsonPath('data.kpis.donation_revenue', 120)
            ->assertJsonPath('data.kpis.total_revenue', 200)
            ->assertJsonPath('data.kpis.task_completion_rate', 100)
            ->assertJsonPath('data.recruitment_summary.promoted', 1);
    }
}
