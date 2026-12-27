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
use App\Models\TicketCheckin;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class TicketCheckInTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $teamMember;
    protected User $visitor;
    protected Event $event;
    protected Event $otherEvent;
    protected TicketTier $tier;
    protected Booking $booking;
    protected Ticket $validTicket;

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
        ]);

        $this->event = Event::create([
            'slug' => 'hijabi-summit-2026',
            'title_ar' => 'قمة حجابي 2026',
            'title_en' => 'Hijabi Summit 2026',
            'description_ar' => 'وصف القمة',
            'description_en' => 'Summit description',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => now()->addDays(10),
            'end_date' => now()->addDays(12),
            'capacity' => 200,
            'status' => EventStatus::Published,
        ]);

        $this->otherEvent = Event::create([
            'slug' => 'tech-talks-2026',
            'title_ar' => 'محادثات تقنية',
            'title_en' => 'Tech Talks 2026',
            'description_ar' => 'وصف الفعالية الأخرى',
            'description_en' => 'Other event description',
            'category' => EventCategory::Workshop,
            'cover_image' => 'https://example.com/cover2.jpg',
            'location_name_ar' => 'جدة',
            'location_name_en' => 'Jeddah',
            'start_date' => now()->addDays(20),
            'end_date' => now()->addDays(21),
            'capacity' => 100,
            'status' => EventStatus::Published,
        ]);

        $this->tier = TicketTier::create([
            'event_id' => $this->event->id,
            'name_ar' => 'فئة كبار الشخصيات VIP',
            'name_en' => 'VIP Tier',
            'price' => 150.00,
            'capacity' => 50,
            'available_quantity' => 49,
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->booking = Booking::create([
            'booking_number' => 'HT-BKG-TEST01',
            'user_id' => $this->visitor->id,
            'event_id' => $this->event->id,
            'status' => BookingStatus::CONFIRMED,
            'total_amount' => 150.00,
            'customer_name' => 'Sara Al-Otaibi',
            'customer_email' => 'sara@example.com',
            'customer_phone' => '+966500000001',
        ]);

        $bookingItem = BookingItem::create([
            'booking_id' => $this->booking->id,
            'ticket_tier_id' => $this->tier->id,
            'quantity' => 1,
            'unit_price' => 150.00,
            'total_price' => 150.00,
        ]);

        $this->validTicket = Ticket::create([
            'booking_id' => $this->booking->id,
            'booking_item_id' => $bookingItem->id,
            'ticket_tier_id' => $this->tier->id,
            'ticket_code' => 'TKT-TEST-VALID-001',
            'security_hash' => hash('sha256', 'TKT-TEST-VALID-001' . config('app.key')),
            'attendee_name' => 'Sara Al-Otaibi',
            'attendee_email' => 'sara@example.com',
            'status' => TicketStatus::VALID,
        ]);
    }

    public function test_guest_or_visitor_cannot_access_checkin_verify(): void
    {

        $this->postJson('/api/v1/checkin/verify', [
            'ticket_code' => $this->validTicket->ticket_code,
        ])->assertStatus(401);

        $this->actingAs($this->visitor, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ])->assertStatus(403);
    }

    public function test_team_member_can_successfully_check_in_valid_ticket(): void
    {
        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
                'security_hash' => $this->validTicket->security_hash,
                'event_id' => $this->event->id,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'used')
            ->assertJsonPath('data.ticket_code', $this->validTicket->ticket_code);

        $this->assertDatabaseHas('tickets', [
            'id' => $this->validTicket->id,
            'status' => TicketStatus::USED->value,
            'checked_in_by' => $this->teamMember->id,
        ]);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'event_id' => $this->event->id,
            'scanned_by' => $this->teamMember->id,
            'status' => 'success',
        ]);
    }

    public function test_duplicate_checkin_attempt_is_rejected_with_409_and_audited(): void
    {

        $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ])->assertStatus(200);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ]);

        $response->assertStatus(409)
            ->assertJsonPath('success', false)
            ->assertJsonPath('status', 409);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'status' => 'duplicate_attempt',
        ]);
    }

    public function test_checkin_with_non_existent_code_returns_404(): void
    {
        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => 'TKT-NON-EXISTENT-CODE',
            ]);

        $response->assertStatus(404)
            ->assertJsonPath('success', false);
    }

    public function test_cancelled_or_refunded_ticket_cannot_check_in(): void
    {
        $this->validTicket->update(['status' => TicketStatus::CANCELLED]);

        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'status' => 'invalid_status',
        ]);
    }

    public function test_ticket_for_different_event_is_rejected(): void
    {
        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
                'event_id' => $this->otherEvent->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'event_id' => $this->otherEvent->id,
            'status' => 'wrong_event',
        ]);
    }

    public function test_tampered_security_hash_is_rejected(): void
    {
        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
                'security_hash' => 'forged_tampered_security_hash_12345',
            ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'status' => 'hash_mismatch',
        ]);
    }

    public function test_live_attendance_stats_calculation(): void
    {

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/checkin/events/{$this->event->id}/stats");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.total_issued', 1)
            ->assertJsonPath('data.total_attended', 0)
            ->assertJsonPath('data.remaining_to_arrive', 1)
            ->assertJsonPath('data.attendance_rate', 0);

        $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ])->assertStatus(200);

        $updatedStats = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/checkin/events/{$this->event->id}/stats");

        $updatedStats->assertStatus(200)
            ->assertJsonPath('data.total_issued', 1)
            ->assertJsonPath('data.total_attended', 1)
            ->assertJsonPath('data.remaining_to_arrive', 0)
            ->assertJsonPath('data.attendance_rate', 100);
    }

    public function test_gatekeeper_history_retrieval(): void
    {

        $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
            ])->assertStatus(200);

        $historyResponse = $this->actingAs($this->teamMember, 'sanctum')
            ->getJson('/api/v1/checkin/history');

        $historyResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.ticket_code', $this->validTicket->ticket_code);
    }

    public function test_checkin_is_rejected_with_422_when_event_has_ended(): void
    {
        $this->event->update([
            'start_date' => now()->subDays(2),
            'end_date' => now()->subHour(),
        ]);

        $response = $this->actingAs($this->teamMember, 'sanctum')
            ->postJson('/api/v1/checkin/verify', [
                'ticket_code' => $this->validTicket->ticket_code,
                'security_hash' => $this->validTicket->security_hash,
                'event_id' => $this->event->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonPath('errors.ticket.is_event_ended', true);

        $this->assertDatabaseHas('tickets', [
            'id' => $this->validTicket->id,
            'status' => TicketStatus::VALID->value,
        ]);

        $this->assertDatabaseHas('ticket_checkins', [
            'ticket_id' => $this->validTicket->id,
            'event_id' => $this->event->id,
            'scanned_by' => $this->teamMember->id,
            'status' => 'event_ended',
        ]);
    }

    public function test_admin_booking_remains_confirmed_and_sales_preserved_after_event_ends(): void
    {
        $this->event->update([
            'start_date' => now()->subDays(3),
            'end_date' => now()->subDay(),
        ]);

        $listResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/bookings');

        $listResponse->assertStatus(200)
            ->assertJsonPath('data.stats.confirmed', 1)
            ->assertJsonPath('data.bookings.0.status', BookingStatus::CONFIRMED->value);

        $this->assertEquals(150.0, (float) $listResponse->json('data.stats.total_sales'));

        $detailResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/bookings/{$this->booking->id}");

        $detailResponse->assertStatus(200)
            ->assertJsonPath('data.status', BookingStatus::CONFIRMED->value)
            ->assertJsonPath('data.tickets.0.is_event_ended', true);
    }
}
