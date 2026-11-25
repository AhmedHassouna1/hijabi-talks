<?php

namespace Tests\Feature\Api\V1;

use App\Enums\BookingStatus;
use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Booking;
use App\Models\Event;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $visitor;
    protected Event $publishedEvent;
    protected Event $draftEvent;
    protected TicketTier $standardTier;
    protected TicketTier $vipTier;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $this->visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $this->publishedEvent = Event::create([
            'slug' => 'test-conference-2026',
            'title_ar' => 'مؤتمر تجريبي 2026',
            'title_en' => 'Test Conference 2026',
            'summary_ar' => 'ملخص تجريبي',
            'summary_en' => 'Test summary',
            'description_ar' => 'وصف تفصيلي للمؤتمر التجريبي',
            'description_en' => 'Detailed description for test conference',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'قاعة المؤتمرات',
            'location_name_en' => 'Conference Hall',
            'start_date' => now()->addDays(10),
            'end_date' => now()->addDays(12),
            'capacity' => 100,
            'is_featured' => true,
            'status' => EventStatus::Published,
            'created_by' => $this->admin->id,
        ]);

        $this->draftEvent = Event::create([
            'slug' => 'draft-event',
            'title_ar' => 'فعالية مسودة',
            'title_en' => 'Draft Event',
            'description_ar' => 'وصف المسودة',
            'description_en' => 'Draft description',
            'category' => EventCategory::Workshop,
            'cover_image' => 'https://example.com/draft.jpg',
            'location_name_ar' => 'قاعة 2',
            'location_name_en' => 'Hall 2',
            'start_date' => now()->addDays(5),
            'end_date' => now()->addDays(6),
            'capacity' => 50,
            'status' => EventStatus::Draft,
            'created_by' => $this->admin->id,
        ]);

        $this->standardTier = TicketTier::create([
            'event_id' => $this->publishedEvent->id,
            'name_ar' => 'تذكرة عامة',
            'name_en' => 'Standard Ticket',
            'price' => 100.00,
            'capacity' => 10,
            'max_per_order' => 5,
            'is_active' => true,
            'sort_order' => 1,
        ]);

        $this->vipTier = TicketTier::create([
            'event_id' => $this->publishedEvent->id,
            'name_ar' => 'تذكرة كبار الشخصيات',
            'name_en' => 'VIP Ticket',
            'price' => 250.00,
            'capacity' => 5,
            'max_per_order' => 2,
            'is_active' => true,
            'sort_order' => 2,
        ]);
    }

    public function test_guest_can_fetch_available_ticket_tiers_for_published_event(): void
    {
        $response = $this->getJson("/api/v1/events/{$this->publishedEvent->slug}/ticket-tiers");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name_en', 'Standard Ticket')
            ->assertJsonPath('data.0.remaining_capacity', 10);
    }

    public function test_guest_cannot_fetch_ticket_tiers_for_draft_event(): void
    {
        $response = $this->getJson("/api/v1/events/{$this->draftEvent->slug}/ticket-tiers");

        $response->assertStatus(404);
    }

    public function test_guest_can_create_a_valid_booking_reservation(): void
    {
        $payload = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'فاطمة الزهراء',
            'customer_email' => 'fatima@example.com',
            'customer_phone' => '+966501112233',
            'currency' => 'USD',
            'items' => [
                [
                    'ticket_tier_id' => $this->standardTier->id,
                    'quantity' => 2,
                ],
                [
                    'ticket_tier_id' => $this->vipTier->id,
                    'quantity' => 1,
                ],
            ],
        ];

        $response = $this->postJson('/api/v1/bookings', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.customer_name', 'فاطمة الزهراء')
            ->assertJsonPath('data.total_quantity', 3)
            ->assertJsonPath('data.total_amount', 450)
            ->assertJsonPath('data.status', BookingStatus::PENDING->value);

        $this->assertDatabaseHas('bookings', [
            'customer_email' => 'fatima@example.com',
            'total_quantity' => 3,
            'status' => BookingStatus::PENDING->value,
        ]);

        $this->assertDatabaseHas('booking_items', [
            'ticket_tier_id' => $this->standardTier->id,
            'quantity' => 2,
        ]);

        // Verify remaining capacity decreased
        $this->assertEquals(8, $this->standardTier->fresh()->remaining_capacity);
        $this->assertEquals(4, $this->vipTier->fresh()->remaining_capacity);
    }

    public function test_booking_creation_fails_when_quantity_exceeds_max_per_order(): void
    {
        $payload = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'نور الهدى',
            'customer_email' => 'nour@example.com',
            'items' => [
                [
                    'ticket_tier_id' => $this->vipTier->id,
                    'quantity' => 4, // Max allowed is 2
                ],
            ],
        ];

        $response = $this->postJson('/api/v1/bookings', $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    public function test_booking_creation_strictly_prevents_overselling(): void
    {
        // Standard tier has capacity of 10. Let's fill 9 seats.
        $payload1 = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'عميل 1',
            'customer_email' => 'customer1@example.com',
            'items' => [
                [
                    'ticket_tier_id' => $this->standardTier->id,
                    'quantity' => 5,
                ],
            ],
        ];
        $this->postJson('/api/v1/bookings', $payload1)->assertStatus(201);

        $payload2 = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'عميل 2',
            'customer_email' => 'customer2@example.com',
            'items' => [
                [
                    'ticket_tier_id' => $this->standardTier->id,
                    'quantity' => 4,
                ],
            ],
        ];
        $this->postJson('/api/v1/bookings', $payload2)->assertStatus(201);

        // Now remaining capacity is 1. Attempting to book 2 should fail with 422!
        $payload3 = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'عميل 3',
            'customer_email' => 'customer3@example.com',
            'items' => [
                [
                    'ticket_tier_id' => $this->standardTier->id,
                    'quantity' => 2,
                ],
            ],
        ];
        $response = $this->postJson('/api/v1/bookings', $payload3);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['items']);
    }

    public function test_guest_can_view_booking_by_booking_number(): void
    {
        $payload = [
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'زينب خالد',
            'customer_email' => 'zainab@example.com',
            'items' => [
                [
                    'ticket_tier_id' => $this->vipTier->id,
                    'quantity' => 1,
                ],
            ],
        ];

        $createRes = $this->postJson('/api/v1/bookings', $payload)->assertStatus(201);
        $bookingNumber = $createRes->json('data.booking_number');

        $response = $this->getJson("/api/v1/bookings/{$bookingNumber}");

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.booking_number', $bookingNumber)
            ->assertJsonPath('data.customer_name', 'زينب خالد');
    }

    public function test_unauthorized_users_cannot_access_admin_ticket_tiers_and_bookings(): void
    {
        $this->getJson("/api/v1/admin/events/{$this->publishedEvent->id}/ticket-tiers")
            ->assertStatus(401);

        $this->actingAs($this->visitor)
            ->getJson("/api/v1/admin/events/{$this->publishedEvent->id}/ticket-tiers")
            ->assertStatus(403);

        $this->actingAs($this->visitor)
            ->getJson('/api/v1/admin/bookings')
            ->assertStatus(403);
    }

    public function test_admin_can_manage_ticket_tiers(): void
    {
        // 1. List tiers
        $this->actingAs($this->admin)
            ->getJson("/api/v1/admin/events/{$this->publishedEvent->id}/ticket-tiers")
            ->assertStatus(200)
            ->assertJsonCount(2, 'data');

        // 2. Create tier
        $createRes = $this->actingAs($this->admin)
            ->postJson("/api/v1/admin/events/{$this->publishedEvent->id}/ticket-tiers", [
                'name_ar' => 'فئة افتراضية',
                'name_en' => 'Virtual Pass',
                'price' => 50.00,
                'capacity' => 100,
                'max_per_order' => 10,
                'is_active' => true,
                'sort_order' => 3,
            ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('data.name_en', 'Virtual Pass');

        $newTierId = $createRes->json('data.id');

        // 3. Update tier
        $this->actingAs($this->admin)
            ->putJson("/api/v1/admin/ticket-tiers/{$newTierId}", [
                'name_en' => 'Virtual Pass Updated',
                'price' => 45.00,
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.name_en', 'Virtual Pass Updated')
            ->assertJsonPath('data.price', 45);

        // 4. Delete tier (empty tier without bookings)
        $this->actingAs($this->admin)
            ->deleteJson("/api/v1/admin/ticket-tiers/{$newTierId}")
            ->assertStatus(200);

        $this->assertDatabaseMissing('ticket_tiers', ['id' => $newTierId]);
    }

    public function test_admin_can_list_and_update_bookings(): void
    {
        // Create sample booking
        $booking = Booking::create([
            'event_id' => $this->publishedEvent->id,
            'customer_name' => 'مريم يوسف',
            'customer_email' => 'maryam@example.com',
            'customer_phone' => '+966509998877',
            'total_quantity' => 1,
            'total_amount' => 100.00,
            'status' => BookingStatus::PENDING,
            'expires_at' => now()->addMinutes(15),
        ]);

        // 1. Admin lists bookings
        $this->actingAs($this->admin)
            ->getJson('/api/v1/admin/bookings')
            ->assertStatus(200)
            ->assertJsonPath('success', true);

        // 2. Admin views single booking
        $this->actingAs($this->admin)
            ->getJson("/api/v1/admin/bookings/{$booking->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.customer_name', 'مريم يوسف');

        // 3. Admin confirms booking
        $this->actingAs($this->admin)
            ->patchJson("/api/v1/admin/bookings/{$booking->id}/status", [
                'status' => 'confirmed',
                'notes' => 'تم التأكيد يدوياً من المشرف',
            ])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'confirmed');

        $this->assertEquals(BookingStatus::CONFIRMED, $booking->fresh()->status);
    }
}
