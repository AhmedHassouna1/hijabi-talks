<?php

namespace Tests\Feature\Api\V1;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Event;
use App\Models\Task;
use App\Models\TeamProfile;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaskManagementTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;
    protected User $teamMember1;
    protected User $teamMember2;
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

        $this->teamMember1 = User::factory()->create([
            'name' => 'Sara Lead',
            'email' => 'sara@hijabitalks.com',
            'role' => UserRole::TeamMember,
            'status' => UserStatus::Active,
        ]);

        TeamProfile::create([
            'user_id' => $this->teamMember1->id,
            'job_title_ar' => 'منسقة رئيسية',
            'job_title_en' => 'Lead Coordinator',
            'department' => TeamDepartment::Operations,
            'is_lead' => true,
        ]);

        $this->teamMember2 = User::factory()->create([
            'name' => 'Noura Gate',
            'email' => 'noura@hijabitalks.com',
            'role' => UserRole::TeamMember,
            'status' => UserStatus::Active,
        ]);

        TeamProfile::create([
            'user_id' => $this->teamMember2->id,
            'job_title_ar' => 'مشرفة استقبال',
            'job_title_en' => 'Reception Supervisor',
            'department' => TeamDepartment::Reception,
            'is_lead' => false,
        ]);

        $this->visitor = User::factory()->create([
            'name' => 'Regular Visitor',
            'email' => 'visitor@example.com',
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $this->event = Event::create([
            'slug' => 'hijabi-forum-2026',
            'title_ar' => 'منتدى المرأة المسلمة 2026',
            'title_en' => 'Muslim Woman Forum 2026',
            'description_ar' => 'وصف الفعالية',
            'description_en' => 'Forum description',
            'category' => EventCategory::Conference,
            'cover_image' => 'https://example.com/cover.jpg',
            'location_name_ar' => 'الرياض',
            'location_name_en' => 'Riyadh',
            'start_date' => now()->addDays(15),
            'end_date' => now()->addDays(17),
            'capacity' => 400,
            'status' => EventStatus::Published,
        ]);
    }

    public function test_unauthenticated_and_visitor_blocked_from_admin_tasks(): void
    {
        // Unauthenticated
        $this->getJson('/api/v1/admin/tasks')->assertStatus(401);

        // Visitor role (403 Forbidden)
        $this->actingAs($this->visitor, 'sanctum')
            ->getJson('/api/v1/admin/tasks')
            ->assertStatus(403);
    }

    public function test_admin_can_list_tasks_with_stats_and_filters(): void
    {
        // Create sample task
        $task = Task::create([
            'event_id' => $this->event->id,
            'title' => 'تجهيز أجهزة المسح الميداني للبوابات',
            'priority' => TaskPriority::High,
            'status' => TaskStatus::InProgress,
            'due_date' => now()->addDays(2),
            'created_by' => $this->admin->id,
        ]);
        $task->assignees()->attach($this->teamMember1->id);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/tasks');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.stats.total', 1)
            ->assertJsonPath('data.stats.in_progress', 1)
            ->assertJsonCount(1, 'data.tasks');

        // Filter by event
        $eventFilterResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/tasks?event_id={$this->event->id}");

        $eventFilterResponse->assertStatus(200)
            ->assertJsonCount(1, 'data.tasks');
    }

    public function test_admin_can_create_task_with_multi_assignees(): void
    {
        $payload = [
            'event_id' => $this->event->id,
            'title' => 'طباعة الباجات وأرقام المقاعد VIP',
            'description' => 'التنسيق مع المطبعة وتجهيز الأشرطة والشارات باللون العنابي الرسمي',
            'priority' => TaskPriority::Urgent->value,
            'status' => TaskStatus::Todo->value,
            'due_date' => now()->addDays(3)->toISOString(),
            'assignee_ids' => [$this->teamMember1->id, $this->teamMember2->id],
        ];

        $response = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/tasks', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.title', 'طباعة الباجات وأرقام المقاعد VIP')
            ->assertJsonPath('data.priority', TaskPriority::Urgent->value)
            ->assertJsonCount(2, 'data.assignees');

        $this->assertDatabaseHas('tasks', [
            'title' => 'طباعة الباجات وأرقام المقاعد VIP',
            'priority' => TaskPriority::Urgent->value,
            'event_id' => $this->event->id,
        ]);

        $this->assertDatabaseHas('task_assignees', [
            'user_id' => $this->teamMember1->id,
        ]);
        $this->assertDatabaseHas('task_assignees', [
            'user_id' => $this->teamMember2->id,
        ]);
    }

    public function test_admin_can_update_task_and_completion_timestamp(): void
    {
        $task = Task::create([
            'event_id' => $this->event->id,
            'title' => 'مهمة مراجعة الصوتيات',
            'priority' => TaskPriority::Medium,
            'status' => TaskStatus::InProgress,
            'created_by' => $this->admin->id,
        ]);

        // Complete the task
        $response = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/tasks/{$task->id}", [
                'status' => TaskStatus::Completed->value,
                'priority' => TaskPriority::High->value,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.status', TaskStatus::Completed->value);

        $this->assertNotNull($response->json('data.completed_at'));
        $this->assertNotNull($task->fresh()->completed_at);

        // Re-open the task
        $reopenResponse = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/tasks/{$task->id}", [
                'status' => TaskStatus::InProgress->value,
            ]);

        $reopenResponse->assertStatus(200)
            ->assertJsonPath('data.status', TaskStatus::InProgress->value);

        $this->assertNull($reopenResponse->json('data.completed_at'));
        $this->assertNull($task->fresh()->completed_at);
    }

    public function test_quick_status_patch_endpoint(): void
    {
        $task = Task::create([
            'title' => 'تجهيز الشاشات',
            'priority' => TaskPriority::Low,
            'status' => TaskStatus::Todo,
            'created_by' => $this->admin->id,
        ]);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/tasks/{$task->id}/status", [
                'status' => TaskStatus::Completed->value,
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.status', TaskStatus::Completed->value);

        $this->assertEquals(TaskStatus::Completed, $task->fresh()->status);
        $this->assertNotNull($task->fresh()->completed_at);
    }

    public function test_admin_can_delete_task(): void
    {
        $task = Task::create([
            'title' => 'مهمة سيتم حذفها',
            'priority' => TaskPriority::Low,
            'status' => TaskStatus::Todo,
            'created_by' => $this->admin->id,
        ]);
        $task->assignees()->attach($this->teamMember1->id);

        $response = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/tasks/{$task->id}");

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $this->assertDatabaseMissing('tasks', ['id' => $task->id]);
        $this->assertDatabaseMissing('task_assignees', ['task_id' => $task->id]);
    }

    public function test_team_member_can_view_assigned_tasks_and_update_status(): void
    {
        $task = Task::create([
            'event_id' => $this->event->id,
            'title' => 'فحص كودات الدخول على البوابة الشرقية',
            'priority' => TaskPriority::High,
            'status' => TaskStatus::Todo,
            'created_by' => $this->admin->id,
        ]);
        $task->assignees()->attach($this->teamMember1->id);

        // Unassigned task (should not appear in teamMember1 list)
        Task::create([
            'title' => 'مهمة عضو آخر',
            'priority' => TaskPriority::Low,
            'status' => TaskStatus::Todo,
            'created_by' => $this->admin->id,
        ]);

        // 1. Team member fetches own tasks
        $response = $this->actingAs($this->teamMember1, 'sanctum')
            ->getJson('/api/v1/team/my-tasks');

        $response->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $task->id);

        // 2. Team member updates status of own task
        $patchResponse = $this->actingAs($this->teamMember1, 'sanctum')
            ->patchJson("/api/v1/team/tasks/{$task->id}/status", [
                'status' => TaskStatus::InProgress->value,
            ]);

        $patchResponse->assertStatus(200)
            ->assertJsonPath('data.status', TaskStatus::InProgress->value);

        $this->assertEquals(TaskStatus::InProgress, $task->fresh()->status);
    }

    public function test_team_member_cannot_update_unassigned_task(): void
    {
        $task = Task::create([
            'title' => 'مهمة خاصة بفاطمة فقط',
            'priority' => TaskPriority::High,
            'status' => TaskStatus::Todo,
            'created_by' => $this->admin->id,
        ]);
        $task->assignees()->attach($this->teamMember1->id);

        // teamMember2 attempts to update teamMember1's task
        $response = $this->actingAs($this->teamMember2, 'sanctum')
            ->patchJson("/api/v1/team/tasks/{$task->id}/status", [
                'status' => TaskStatus::Completed->value,
            ]);

        $response->assertStatus(403);
    }

    public function test_overdue_tasks_detection(): void
    {
        $overdueTask = Task::create([
            'title' => 'مهمة منتهية الموعد النهائي',
            'priority' => TaskPriority::Urgent,
            'status' => TaskStatus::Todo,
            'due_date' => now()->subDay(), // Past due
            'created_by' => $this->admin->id,
        ]);

        $this->assertTrue($overdueTask->isOverdue());

        $stats = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/tasks/stats');

        $stats->assertStatus(200)
            ->assertJsonPath('data.overdue', 1);
    }
}
