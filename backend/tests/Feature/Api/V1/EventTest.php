<?php

namespace Tests\Feature\Api\V1;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\EventSchedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $visitor;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();

        $this->admin = User::where('email', 'admin@hijabitalks.com')->firstOrFail();
        $this->visitor = User::where('email', 'visitor@hijabitalks.com')->firstOrFail();
    }

    /**
     * Test public events listing returns upcoming published events.
     */
    public function test_guest_can_list_published_upcoming_events(): void
    {
        $response = $this->getJson('/api/v1/events');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    'events' => [
                        '*' => [
                            'id',
                            'slug',
                            'title',
                            'title_ar',
                            'title_en',
                            'category',
                            'cover_image',
                            'start_date',
                            'end_date',
                            'capacity',
                            'status',
                        ],
                    ],
                    'pagination',
                ],
            ]);

        // Draft events must NOT appear in public list
        $slugs = collect($response->json('data.events'))->pluck('slug');
        $this->assertNotContains('tech-innovation-seminar-2026', $slugs);
    }

    /**
     * Test category filtering on public events list.
     */
    public function test_guest_can_filter_events_by_category(): void
    {
        $response = $this->getJson('/api/v1/events?category=' . EventCategory::Workshop->value);

        $response->assertStatus(200);
        $events = $response->json('data.events');

        $this->assertNotEmpty($events);
        foreach ($events as $item) {
            $this->assertEquals(EventCategory::Workshop->value, $item['category']);
        }
    }

    /**
     * Test search query on public events.
     */
    public function test_guest_can_search_events(): void
    {
        $response = $this->getJson('/api/v1/events?search=السنوي');

        $response->assertStatus(200);
        $this->assertNotEmpty($response->json('data.events'));
    }

    /**
     * Test featured event retrieval for hero spotlight.
     */
    public function test_guest_can_fetch_featured_event(): void
    {
        $response = $this->getJson('/api/v1/events/featured');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'is_featured' => true,
                ],
            ]);
    }

    /**
     * Test public event details retrieval by slug with schedules and media.
     */
    public function test_guest_can_fetch_event_details_by_slug(): void
    {
        $event = Event::where('slug', 'hijabi-talks-annual-conference-2026')->firstOrFail();

        $response = $this->getJson("/api/v1/events/{$event->slug}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'id' => $event->id,
                    'slug' => $event->slug,
                ],
            ])
            ->assertJsonStructure([
                'data' => [
                    'schedules' => [
                        '*' => ['id', 'day_number', 'start_time', 'end_time', 'title', 'speaker_name'],
                    ],
                    'media' => [
                        '*' => ['id', 'media_type', 'file_url'],
                    ],
                ],
            ]);
    }

    /**
     * Test guest cannot view draft event by slug.
     */
    public function test_guest_cannot_view_draft_event(): void
    {
        $draft = Event::where('status', EventStatus::Draft->value)->firstOrFail();

        $response = $this->getJson("/api/v1/events/{$draft->slug}");
        $response->assertStatus(404);
    }

    /**
     * Test public archive events list.
     */
    public function test_guest_can_fetch_archived_events(): void
    {
        $response = $this->getJson('/api/v1/events/archive');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    'events',
                    'pagination',
                ],
            ]);

        $slugs = collect($response->json('data.events'))->pluck('slug');
        $this->assertContains('annual-hijabi-meetup-2025', $slugs);
    }

    /**
     * Test unauthorized users cannot access admin events CRUD.
     */
    public function test_unauthorized_users_blocked_from_admin_events(): void
    {
        // Guest
        $this->getJson('/api/v1/admin/events')->assertStatus(401);

        // Visitor role
        $this->actingAs($this->visitor, 'sanctum')
            ->getJson('/api/v1/admin/events')
            ->assertStatus(403);
    }

    /**
     * Test admin can list events with stats summary.
     */
    public function test_admin_can_list_events_with_stats(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/events');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'events',
                    'pagination',
                    'stats' => ['total', 'published', 'draft', 'completed'],
                ],
            ]);
    }

    /**
     * Test admin can create a new event with auto-generated slug.
     */
    public function test_admin_can_create_event(): void
    {
        $payload = [
            'title_ar' => 'ملتقى رائدات التقنية والابتكار',
            'title_en' => 'Women in Tech & Innovation Summit',
            'summary_ar' => 'ملتقى تقني يستعرض إنجازات المهندسات والمبتكرات.',
            'summary_en' => 'Tech summit spotlighting female engineers and innovators.',
            'description_ar' => 'تفاصيل موسعة عن الملتقى وأوراق العمل والجلسات الحوارية المصاحبة.',
            'description_en' => 'Comprehensive summit details, research papers, and discussion sessions.',
            'category' => EventCategory::Conference->value,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'مركز المؤتمرات الرقمي',
            'location_name_en' => 'Digital Conference Center',
            'address_ar' => 'الرياض',
            'address_en' => 'Riyadh',
            'start_date' => now()->addDays(60)->toDateTimeString(),
            'end_date' => now()->addDays(62)->toDateTimeString(),
            'capacity' => 500,
            'is_featured' => false,
            'status' => EventStatus::Published->value,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/events', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'title_ar' => 'ملتقى رائدات التقنية والابتكار',
                    'slug' => 'women-in-tech-innovation-summit',
                ],
            ]);

        $this->assertDatabaseHas('events', [
            'slug' => 'women-in-tech-innovation-summit',
        ]);
    }

    /**
     * Test event creation validation: end_date must be after or equal to start_date.
     */
    public function test_create_event_fails_when_dates_are_invalid(): void
    {
        $payload = [
            'title_ar' => 'فعالية غير صالحة التواريخ',
            'title_en' => 'Invalid Dates Event',
            'description_ar' => 'وصف',
            'description_en' => 'Description',
            'category' => EventCategory::Meetup->value,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'المقر',
            'location_name_en' => 'Location',
            'start_date' => now()->addDays(10)->toDateTimeString(),
            'end_date' => now()->addDays(5)->toDateTimeString(), // Invalid: before start
            'capacity' => 50,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/events', $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['end_date']);
    }

    /**
     * Test admin can update an existing event.
     */
    public function test_admin_can_update_event(): void
    {
        $event = Event::firstOrFail();

        $updatePayload = [
            'title_ar' => 'عنوان محدث بواسطة المشرف',
            'capacity' => 4500,
            'is_featured' => true,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/events/{$event->id}", $updatePayload);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'title_ar' => 'عنوان محدث بواسطة المشرف',
                    'capacity' => 4500,
                ],
            ]);

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'title_ar' => 'عنوان محدث بواسطة المشرف',
            'capacity' => 4500,
        ]);
    }

    /**
     * Test admin can manage event schedule items.
     */
    public function test_admin_can_manage_event_schedules(): void
    {
        $event = Event::firstOrFail();

        // 1. Create schedule item
        $schedulePayload = [
            'day_number' => 1,
            'start_time' => '14:00',
            'end_time' => '15:30',
            'title_ar' => 'جلسة نقاش إضافية',
            'title_en' => 'Extra Discussion Session',
            'speaker_name_ar' => 'د. هدى الدوسري',
            'speaker_name_en' => 'Dr. Huda Al-Dossary',
            'description_ar' => 'وصف الجلسة التدريبية',
            'description_en' => 'Session description',
        ];

        $createResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/events/{$event->id}/schedules", $schedulePayload);

        $createResponse->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'title_ar' => 'جلسة نقاش إضافية',
                ],
            ]);

        $scheduleId = $createResponse->json('data.id');

        // 2. Delete schedule item
        $deleteResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/events/schedules/{$scheduleId}");

        $deleteResponse->assertStatus(200);
        $this->assertDatabaseMissing('event_schedules', ['id' => $scheduleId]);
    }

    /**
     * Test admin can update event status.
     */
    public function test_admin_can_update_event_status(): void
    {
        $event = Event::where('status', EventStatus::Draft->value)->firstOrFail();

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/events/{$event->id}/status", [
                'status' => EventStatus::Published->value,
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'status' => EventStatus::Published->value,
                ],
            ]);

        $this->assertEquals(EventStatus::Published, $event->fresh()->status);
    }

    /**
     * Test admin can delete an event.
     */
    public function test_admin_can_delete_event(): void
    {
        $event = Event::where('slug', 'tech-innovation-seminar-2026')->firstOrFail();

        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/events/{$event->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('events', ['id' => $event->id]);
    }
}
