<?php

namespace Tests\Feature\Api\V1;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Models\Event;
use App\Models\EventSchedule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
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

        $slugs = collect($response->json('data.events'))->pluck('slug');
        $this->assertNotContains('tech-innovation-seminar-2026', $slugs);
    }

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

    public function test_guest_can_search_events(): void
    {
        $response = $this->getJson('/api/v1/events?search=السنوي');

        $response->assertStatus(200);
        $this->assertNotEmpty($response->json('data.events'));
    }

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

    public function test_guest_cannot_view_draft_event(): void
    {
        $draft = Event::where('status', EventStatus::Draft->value)->firstOrFail();

        $response = $this->getJson("/api/v1/events/{$draft->slug}");
        $response->assertStatus(404);
    }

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

    public function test_unauthorized_users_blocked_from_admin_events(): void
    {

        $this->getJson('/api/v1/admin/events')->assertStatus(401);

        $this->actingAs($this->visitor, 'sanctum')
            ->getJson('/api/v1/admin/events')
            ->assertStatus(403);
    }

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
            'end_date' => now()->addDays(5)->toDateTimeString(),
            'capacity' => 50,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/events', $payload);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['end_date']);
    }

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

    public function test_admin_can_manage_event_schedules(): void
    {
        $event = Event::firstOrFail();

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

        $deleteResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/events/schedules/{$scheduleId}");

        $deleteResponse->assertStatus(200);
        $this->assertDatabaseMissing('event_schedules', ['id' => $scheduleId]);
    }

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

    public function test_admin_can_delete_event(): void
    {
        $event = Event::where('slug', 'tech-innovation-seminar-2026')->firstOrFail();

        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/events/{$event->id}");

        $response->assertStatus(200);
        $this->assertDatabaseMissing('events', ['id' => $event->id]);
    }

    public function test_admin_can_create_event_with_optional_schedules_and_media(): void
    {
        $payload = [
            'title_ar' => 'فعالية مع أجندة ومعرض',
            'title_en' => 'Event With Agenda & Media',
            'description_ar' => 'وصف تفصيلي للفعالية',
            'description_en' => 'Detailed event description',
            'category' => EventCategory::Conference->value,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => '2026-12-01 09:00:00',
            'end_date' => '2026-12-01 17:00:00',
            'capacity' => 200,
            'status' => EventStatus::Published->value,
            'schedules' => [
                [
                    'day_number' => 1,
                    'start_time' => '09:30',
                    'end_time' => '10:30',
                    'title_ar' => 'الجلسة الافتتاحية',
                    'title_en' => 'Opening Keynote',
                    'speaker_name_ar' => 'أ. سارة',
                    'speaker_name_en' => 'Sara',
                ],
            ],
            'media' => [
                [
                    'media_type' => 'image',
                    'file_url' => 'https://example.com/gallery1.jpg',
                    'caption_ar' => 'صورة من القاعة',
                    'caption_en' => 'Hall photo',
                ],
            ],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/events', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonCount(1, 'data.schedules')
            ->assertJsonCount(1, 'data.media');
    }

    public function test_admin_can_upload_and_manage_event_media(): void
    {
        Storage::fake('public');

        $file = UploadedFile::fake()->image('banner.jpg', 800, 600);

        $uploadResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/events/upload-media', [
                'file' => $file,
            ]);

        $uploadResponse->assertStatus(201)
            ->assertJsonStructure([
                'success',
                'data' => ['url', 'path'],
            ]);

        $uploadedPath = $uploadResponse->json('data.path');
        Storage::disk('public')->assertExists($uploadedPath);

        $event = Event::firstOrFail();

        $addMediaResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/events/{$event->id}/media", [
                'media_type' => 'image',
                'file_url' => $uploadResponse->json('data.url'),
                'caption_ar' => 'صورة مرفوعة',
                'caption_en' => 'Uploaded photo',
            ]);

        $addMediaResponse->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'media_type' => 'image',
                    'caption_ar' => 'صورة مرفوعة',
                ],
            ]);

        $mediaId = $addMediaResponse->json('data.id');

        $deleteResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/events/media/{$mediaId}");

        $deleteResponse->assertStatus(200);
        $this->assertDatabaseMissing('event_media', ['id' => $mediaId]);
    }
}
