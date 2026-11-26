<?php

namespace Tests\Feature\Api;

use App\Enums\BookingStatus;
use App\Enums\DonationStatus;
use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\PaymentStatus;
use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Booking;
use App\Models\BookingItem;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Payment;
use App\Models\Task;
use App\Models\Ticket;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReportsAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_reports_endpoints_enforce_admin_rbac(): void
    {
        $visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($visitor);
        $this->getJson('/api/v1/admin/reports/overview')->assertStatus(403);
        $this->get('/api/v1/admin/reports/export?type=events')->assertStatus(403);
    }

    public function test_admin_can_fetch_accurate_analytics_overview_and_export_csv(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $event = Event::create([
            'title_ar' => 'ملتقى التمكين',
            'title_en' => 'Empowerment Summit',
            'description_ar' => 'وصف',
            'description_en' => 'Description',
            'category' => EventCategory::Conference,
            'cover_image' => 'events/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => now()->addDays(5),
            'end_date' => now()->addDays(5)->addHours(4),
            'capacity' => 100,
            'status' => EventStatus::Published,
            'created_by' => $admin->id,
        ]);

        $tier = TicketTier::create([
            'event_id' => $event->id,
            'name_ar' => 'تذكرة عادية',
            'name_en' => 'Standard',
            'price' => 50,
            'quantity' => 100,
            'sold_count' => 2,
            'max_per_order' => 5,
            'is_active' => true,
        ]);

        $booking = Booking::create([
            'event_id' => $event->id,
            'customer_name' => 'Test Buyer',
            'customer_email' => 'buyer@example.com',
            'total_amount' => 100,
            'currency' => 'USD',
            'status' => BookingStatus::CONFIRMED,
        ]);

        $item = BookingItem::create([
            'booking_id' => $booking->id,
            'ticket_tier_id' => $tier->id,
            'quantity' => 2,
            'unit_price' => 50,
            'subtotal' => 100,
        ]);

        Payment::create([
            'booking_id' => $booking->id,
            'payment_method' => 'stripe',
            'amount' => 100,
            'currency' => 'USD',
            'status' => PaymentStatus::SUCCEEDED,
        ]);

        Ticket::create([
            'booking_id' => $booking->id,
            'booking_item_id' => $item->id,
            'ticket_tier_id' => $tier->id,
            'attendee_name' => 'Attendee 1',
            'attendee_email' => 'a1@example.com',
            'status' => TicketStatus::USED,
            'used_at' => now(),
        ]);

        Ticket::create([
            'booking_id' => $booking->id,
            'booking_item_id' => $item->id,
            'ticket_tier_id' => $tier->id,
            'attendee_name' => 'Attendee 2',
            'attendee_email' => 'a2@example.com',
            'status' => TicketStatus::VALID,
        ]);

        Donation::create([
            'donation_number' => 'DON-2026-REP01',
            'donor_name' => '=EvilFormula',
            'donor_email' => 'donor@example.com',
            'amount' => 200,
            'currency' => 'USD',
            'payment_method' => 'stripe',
            'status' => DonationStatus::COMPLETED,
            'completed_at' => now(),
        ]);

        Task::create([
            'event_id' => $event->id,
            'title' => 'Setup Hall',
            'priority' => TaskPriority::High,
            'status' => TaskStatus::Completed,
            'created_by' => $admin->id,
            'completed_at' => now(),
        ]);

        Sanctum::actingAs($admin);

        $overview = $this->getJson('/api/v1/admin/reports/overview');

        $overview->assertStatus(200)
            ->assertJsonPath('data.kpis.tickets_sold', 2)
            ->assertJsonPath('data.kpis.tickets_checked_in', 1)
            ->assertJsonPath('data.kpis.attendance_rate', 50)
            ->assertJsonPath('data.kpis.ticket_revenue', 100)
            ->assertJsonPath('data.kpis.donation_revenue', 200)
            ->assertJsonPath('data.kpis.total_revenue', 300)
            ->assertJsonPath('data.kpis.task_completion_rate', 100);

        $csvRes = $this->get('/api/v1/admin/reports/export?type=donations');
        $csvRes->assertStatus(200);
        $this->assertStringStartsWith('text/csv', (string) $csvRes->headers->get('Content-Type'));
        $content = $csvRes->getContent();
        $this->assertStringStartsWith("\xEF\xBB\xBF", $content);
        $this->assertStringContainsString("'=EvilFormula", $content);
    }
}
