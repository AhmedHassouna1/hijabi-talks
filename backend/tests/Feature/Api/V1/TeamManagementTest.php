<?php

namespace Tests\Feature\Api\V1;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Event;
use App\Models\TeamProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeamManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $teamMember;
    protected User $visitor;
    protected Event $event;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'name' => 'Admin Boss',
            'email' => 'admin@hijabitalks.com',
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        $this->teamMember = User::factory()->create([
            'name' => 'Fatima Team',
            'email' => 'fatima@hijabitalks.com',
            'role' => UserRole::TeamMember,
            'status' => UserStatus::Active,
        ]);

        TeamProfile::create([
            'user_id' => $this->teamMember->id,
            'job_title_ar' => 'منسقة فعاليات ميدانية',
            'job_title_en' => 'Field Event Coordinator',
            'department' => TeamDepartment::Operations,
            'is_lead' => true,
        ]);

        $this->visitor = User::factory()->create([
            'name' => 'Sara Visitor',
            'email' => 'sara@example.com',
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $this->event = Event::create([
            'slug' => 'summit-2026',
            'title_ar' => 'قمة التمكين 2026',
            'title_en' => 'Empowerment Summit 2026',
            'description_ar' => 'وصف الفعالية',
            'description_en' => 'Event description',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => now()->addDays(20),
            'end_date' => now()->addDays(22),
            'capacity' => 300,
            'status' => EventStatus::Published,
        ]);
    }

    public function test_unauthenticated_and_visitor_blocked_from_admin_team(): void
    {
        // Unauthenticated
        $this->getJson('/api/v1/admin/team')->assertStatus(401);

        // Visitor role (403 Forbidden)
        $this->actingAs($this->visitor, 'sanctum')
            ->getJson('/api/v1/admin/team')
            ->assertStatus(403);
    }

    public function test_admin_can_list_team_members_with_stats_and_filters(): void
    {
        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/team');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.stats.total_members', 2)
            ->assertJsonPath('data.stats.active_members', 2);

        // Filter by department
        $filteredResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/team?department=operations');

        $filteredResponse->assertStatus(200)
            ->assertJsonCount(1, 'data.members');
    }

    public function test_admin_can_create_team_member_with_profile_and_event(): void
    {
        $payload = [
            'name' => 'Amina Al-Mansour',
            'email' => 'amina@hijabitalks.com',
            'phone' => '+966501234567',
            'password' => 'SecurePass123!',
            'job_title_ar' => 'مسؤولة بوابات واستقبال',
            'job_title_en' => 'Reception & Gate Officer',
            'department' => TeamDepartment::Reception->value,
            'bio_ar' => 'خبرة ٤ سنوات في إدارة الحشود والاستقبال.',
            'is_lead' => false,
            'assignments' => [
                [
                    'event_id' => $this->event->id,
                    'role_in_event' => 'مشرفة البوابة رقم ١',
                ],
            ],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/team', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Amina Al-Mansour')
            ->assertJsonPath('data.profile.department', TeamDepartment::Reception->value)
            ->assertJsonPath('data.assigned_events_count', 1);

        $this->assertDatabaseHas('users', [
            'email' => 'amina@hijabitalks.com',
            'role' => UserRole::TeamMember->value,
        ]);

        $this->assertDatabaseHas('team_profiles', [
            'department' => TeamDepartment::Reception->value,
            'job_title_ar' => 'مسؤولة بوابات واستقبال',
        ]);

        $this->assertDatabaseHas('event_team_members', [
            'event_id' => $this->event->id,
            'role_in_event' => 'مشرفة البوابة رقم ١',
        ]);
    }

    public function test_create_team_member_fails_on_duplicate_email(): void
    {
        $payload = [
            'name' => 'Duplicate User',
            'email' => 'fatima@hijabitalks.com', // Already taken by $this->teamMember
            'job_title_ar' => 'منسقة',
            'job_title_en' => 'Coordinator',
            'department' => TeamDepartment::Operations->value,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/team', $payload);

        $response->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['email']]);
    }

    public function test_admin_can_update_team_member_profile(): void
    {
        $payload = [
            'name' => 'Fatima Al-Zahrani',
            'job_title_ar' => 'رئيسة فريق العمليات الميدانية',
            'job_title_en' => 'Head of Field Operations',
            'department' => TeamDepartment::Operations->value,
            'is_lead' => true,
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/team/{$this->teamMember->id}", $payload);

        $response->assertStatus(200)
            ->assertJsonPath('data.name', 'Fatima Al-Zahrani')
            ->assertJsonPath('data.profile.job_title_ar', 'رئيسة فريق العمليات الميدانية');

        $this->assertDatabaseHas('team_profiles', [
            'user_id' => $this->teamMember->id,
            'job_title_ar' => 'رئيسة فريق العمليات الميدانية',
        ]);
    }

    public function test_admin_can_assign_and_unassign_team_member_to_event(): void
    {
        // 1. Assign member to event
        $assignResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson("/api/v1/admin/team/{$this->teamMember->id}/assign-event", [
                'event_id' => $this->event->id,
                'role_in_event' => 'قائدة إدارة المسرح والضيوف',
                'notes' => 'التواجد قبل موعد البداية بساعتين',
            ]);

        $assignResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.role_in_event', 'قائدة إدارة المسرح والضيوف');

        $this->assertDatabaseHas('event_team_members', [
            'event_id' => $this->event->id,
            'user_id' => $this->teamMember->id,
            'role_in_event' => 'قائدة إدارة المسرح والضيوف',
        ]);

        // 2. Unassign member from event
        $unassignResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/team/{$this->teamMember->id}/events/{$this->event->id}");

        $unassignResponse->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('event_team_members', [
            'event_id' => $this->event->id,
            'user_id' => $this->teamMember->id,
        ]);
    }

    public function test_team_member_can_fetch_their_own_assigned_events_and_profile(): void
    {
        // Assign first
        $this->teamMember->assignedEvents()->attach($this->event->id, [
            'role_in_event' => 'منسقة الاستقبال',
            'assigned_at' => now(),
        ]);

        // Get profile
        $profileResponse = $this->actingAs($this->teamMember, 'sanctum')
            ->getJson('/api/v1/team/my-profile');

        $profileResponse->assertStatus(200)
            ->assertJsonPath('data.email', 'fatima@hijabitalks.com')
            ->assertJsonPath('data.profile.department', TeamDepartment::Operations->value);

        // Get assigned events
        $eventsResponse = $this->actingAs($this->teamMember, 'sanctum')
            ->getJson('/api/v1/team/my-events');

        $eventsResponse->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $this->event->slug);
    }

    public function test_admin_can_view_event_team_roster(): void
    {
        $this->teamMember->assignedEvents()->attach($this->event->id, [
            'role_in_event' => 'مشرفة القاعة',
            'assigned_at' => now(),
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/events/{$this->event->id}/team");

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.member.name', 'Fatima Team');
    }
}
