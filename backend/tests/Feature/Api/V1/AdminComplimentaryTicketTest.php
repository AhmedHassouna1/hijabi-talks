<?php

namespace Tests\Feature\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\TicketIssuedMail;
use App\Models\Booking;
use App\Models\Event;
use App\Models\Ticket;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class AdminComplimentaryTicketTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $teamMember;
    protected User $visitor;
    protected Event $event;
    protected TicketTier $vipTier;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $this->teamMember = User::factory()->create([
            'role' => UserRole::TeamMember,
            'status' => UserStatus::Active,
        ]);

        $this->visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
            'email' => 'guest@example.com',
        ]);

        $this->event = Event::create([
            'slug' => 'hijabi-summit-2026',
            'title_ar' => 'قمة حجابي توكس 2026',
            'title_en' => 'Hijabi Talks Summit 2026',
            'description_ar' => 'وصف الفعالية',
            'description_en' => 'Event description',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'القاعة الرئيسية',
            'location_name_en' => 'Main Hall',
            'start_date' => now()->addDays(10),
            'end_date' => now()->addDays(11),
            'capacity' => 100,
            'status' => EventStatus::Published,
            'created_by' => $this->admin->id,
        ]);

        $this->vipTier = TicketTier::create([
            'event_id' => $this->event->id,
            'name_ar' => 'تذكرة VIP',
            'name_en' => 'VIP Pass',
            'price' => 150.00,
            'capacity' => 5,
            'max_per_order' => 2,
            'is_active' => true,
            'sort_order' => 1,
        ]);
    }

    public function test_admin_can_grant_complimentary_tickets_and_send_email(): void
    {
        Mail::fake();

        $response = $this->actingAs($this->admin)->postJson('/api/v1/admin/bookings/grant', [
            'event_id' => $this->event->id,
            'customer_name' => 'Guest VIP',
            'customer_email' => 'guest@example.com',
            'customer_phone' => '+1234567890',
            'notes' => 'Keynote Speaker',
            'send_email' => true,
            'items' => [
                [
                    'ticket_tier_id' => $this->vipTier->id,
                    'quantity' => 2,
                ],
            ],
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', BookingStatus::CONFIRMED->value)
            ->assertJsonPath('data.is_complimentary', true)
            ->assertJsonPath('data.total_amount', 0)
            ->assertJsonPath('data.total_quantity', 2)
            ->assertJsonPath('data.granted_by_name', $this->admin->name)
            ->assertJsonCount(2, 'data.tickets');

        $this->assertDatabaseHas('bookings', [
            'event_id' => $this->event->id,
            'user_id' => $this->visitor->id,
            'customer_email' => 'guest@example.com',
            'total_amount' => 0.00,
            'status' => BookingStatus::CONFIRMED->value,
            'is_complimentary' => true,
            'granted_by' => $this->admin->id,
        ]);

        $this->assertDatabaseHas('booking_items', [
            'ticket_tier_id' => $this->vipTier->id,
            'quantity' => 2,
            'unit_price' => 0.00,
            'subtotal' => 0.00,
        ]);

        $this->assertSame(2, Ticket::where('ticket_tier_id', $this->vipTier->id)->count());

        Mail::assertSent(TicketIssuedMail::class, function (TicketIssuedMail $mail) {
            return $mail->hasTo('guest@example.com') && $mail->booking->is_complimentary === true;
        });
    }

    public function test_admin_can_grant_complimentary_tickets_without_sending_email(): void
    {
        Mail::fake();

        $response = $this->actingAs($this->admin)->postJson('/api/v1/admin/bookings/grant', [
            'event_id' => $this->event->id,
            'customer_name' => 'Silent Guest',
            'customer_email' => 'silent@example.com',
            'send_email' => false,
            'items' => [
                [
                    'ticket_tier_id' => $this->vipTier->id,
                    'quantity' => 1,
                ],
            ],
        ]);

        $response->assertCreated();
        Mail::assertNothingSent();
    }

    public function test_non_admin_cannot_grant_complimentary_tickets(): void
    {
        $payload = [
            'event_id' => $this->event->id,
            'customer_name' => 'Unauthorized',
            'customer_email' => 'unauth@example.com',
            'items' => [
                ['ticket_tier_id' => $this->vipTier->id, 'quantity' => 1],
            ],
        ];

        $this->postJson('/api/v1/admin/bookings/grant', $payload)->assertUnauthorized();
        $this->actingAs($this->visitor)->postJson('/api/v1/admin/bookings/grant', $payload)->assertForbidden();
        $this->actingAs($this->teamMember)->postJson('/api/v1/admin/bookings/grant', $payload)->assertForbidden();
    }

    public function test_granting_complimentary_tickets_respects_tier_capacity(): void
    {
        $response = $this->actingAs($this->admin)->postJson('/api/v1/admin/bookings/grant', [
            'event_id' => $this->event->id,
            'customer_name' => 'Over Capacity',
            'customer_email' => 'over@example.com',
            'items' => [
                ['ticket_tier_id' => $this->vipTier->id, 'quantity' => 6],
            ],
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    public function test_complimentary_ticket_appears_in_my_bookings_works_for_checkin_and_cancels_cleanly(): void
    {
        Mail::fake();

        $grantResponse = $this->actingAs($this->admin)->postJson('/api/v1/admin/bookings/grant', [
            'event_id' => $this->event->id,
            'customer_name' => 'Guest VIP',
            'customer_email' => 'guest@example.com',
            'items' => [
                ['ticket_tier_id' => $this->vipTier->id, 'quantity' => 1],
            ],
        ]);

        $grantResponse->assertCreated();
        $bookingId = $grantResponse->json('data.id');
        $ticketCode = $grantResponse->json('data.tickets.0.ticket_code');
        $securityHash = $grantResponse->json('data.tickets.0.security_hash');

        // Visible in recipient's My Bookings
        $myBookings = $this->actingAs($this->visitor)->getJson('/api/v1/my-bookings');
        $myBookings->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.is_complimentary', true);

        // Valid for gate check-in
        $checkInResponse = $this->actingAs($this->teamMember)->postJson('/api/v1/checkin/verify', [
            'ticket_code' => $ticketCode,
            'security_hash' => $securityHash,
            'event_id' => $this->event->id,
        ]);
        $checkInResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'used');

        // Admin filters complimentary bookings
        $filtered = $this->actingAs($this->admin)->getJson('/api/v1/admin/bookings?is_complimentary=true');
        $filtered->assertOk()
            ->assertJsonPath('data.stats.complimentary', 1)
            ->assertJsonCount(1, 'data.bookings');

        // Cancelling booking invalidates tickets
        $this->actingAs($this->admin)->patchJson("/api/v1/admin/bookings/{$bookingId}/status", [
            'status' => BookingStatus::CANCELLED->value,
        ])->assertOk();

        $this->assertDatabaseHas('tickets', [
            'ticket_code' => $ticketCode,
            'status' => TicketStatus::CANCELLED->value,
        ]);
    }
}
