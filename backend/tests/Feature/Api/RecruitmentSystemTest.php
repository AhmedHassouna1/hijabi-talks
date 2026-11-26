<?php

namespace Tests\Feature\Api;

use App\Enums\ApplicationStatus;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\ApplicationReceivedMail;
use App\Models\RecruitmentApplication;
use App\Models\RecruitmentForm;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class RecruitmentSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_fetch_active_recruitment_form(): void
    {
        $response = $this->getJson('/api/v1/recruitment/form');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.is_open', true);
    }

    public function test_admin_can_toggle_recruitment_and_closed_form_rejects_applications(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson('/api/v1/admin/recruitment/form/toggle', ['is_open' => false])
            ->assertStatus(200)
            ->assertJsonPath('data.is_open', false);

        $this->getJson('/api/v1/system/ui-config')
            ->assertStatus(200)
            ->assertJsonPath('data.feature_flags.recruitment_open', false);

        $this->postJson('/api/v1/recruitment/apply', [
            'applicant_name' => 'Mariam Salem',
            'applicant_email' => 'mariam@example.com',
        ])->assertStatus(422);
    }

    public function test_dynamic_form_validation_and_file_upload_submission(): void
    {
        Mail::fake();
        Storage::fake('public');

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        $this->putJson('/api/v1/admin/recruitment/form', [
            'title_ar' => 'انضمي للفريق',
            'title_en' => 'Join Team',
            'is_open' => true,
            'fields' => [
                [
                    'id' => 'f1',
                    'key' => 'track',
                    'type' => 'select',
                    'label_ar' => 'المجال',
                    'label_en' => 'Track',
                    'required' => true,
                    'options' => [
                        ['value' => 'media', 'label_ar' => 'إعلام', 'label_en' => 'Media'],
                    ],
                    'order' => 1,
                ],
                [
                    'id' => 'f2',
                    'key' => 'cv',
                    'type' => 'file',
                    'label_ar' => 'السيرة الذاتية',
                    'label_en' => 'CV',
                    'required' => true,
                    'order' => 2,
                ],
            ],
        ])->assertStatus(200);

        $this->postJson('/api/v1/recruitment/apply', [
            'applicant_name' => 'Hanaa Zayed',
            'applicant_email' => 'hanaa@example.com',
            'answers' => [],
        ])->assertStatus(422);

        $file = UploadedFile::fake()->create('cv.pdf', 200, 'application/pdf');

        $res = $this->post('/api/v1/recruitment/apply', [
            'applicant_name' => 'Hanaa Zayed',
            'applicant_email' => 'hanaa@example.com',
            'answers' => json_encode(['track' => 'media']),
            'files' => ['cv' => $file],
        ], ['Accept' => 'application/json']);

        $res->assertStatus(201)
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.answers.track', 'media');

        $app = RecruitmentApplication::firstOrFail();
        $this->assertArrayHasKey('cv', $app->attachments);
        Storage::disk('public')->assertExists($app->attachments['cv']['path']);

        Mail::assertQueued(ApplicationReceivedMail::class, 1);
    }

    public function test_admin_can_review_and_promote_applicant_to_team_member_with_rbac(): void
    {
        $form = RecruitmentForm::create([
            'title_ar' => 'انضمي',
            'title_en' => 'Join',
            'is_open' => true,
            'fields' => [],
        ]);

        $application = RecruitmentApplication::create([
            'application_number' => 'APP-2026-TEST01',
            'recruitment_form_id' => $form->id,
            'applicant_name' => 'Nour Al-Hasan',
            'applicant_email' => 'nour.applicant@example.com',
            'applicant_phone' => '+966501234567',
            'answers' => ['bio' => 'Experienced coordinator'],
            'status' => ApplicationStatus::PENDING,
        ]);

        $visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($visitor);
        $this->getJson('/api/v1/admin/recruitment/applications')->assertStatus(403);

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/v1/admin/recruitment/applications/{$application->id}/status", [
            'status' => 'accepted',
            'admin_notes' => 'Strong coordination skills',
        ])->assertStatus(200)->assertJsonPath('data.status', 'accepted');

        $promote = $this->postJson("/api/v1/admin/recruitment/applications/{$application->id}/promote", [
            'department' => 'operations',
            'job_title_ar' => 'منسقة فعاليات',
            'job_title_en' => 'Event Coordinator',
        ]);

        $promote->assertStatus(200)
            ->assertJsonPath('data.status', 'promoted');

        $promotedUser = User::where('email', 'nour.applicant@example.com')->firstOrFail();
        $this->assertEquals(UserRole::TeamMember, $promotedUser->role);
        $this->assertNotNull($promotedUser->teamProfile);
        $this->assertEquals('operations', $promotedUser->teamProfile->department->value);

        $this->postJson("/api/v1/admin/recruitment/applications/{$application->id}/promote", [
            'department' => 'operations',
            'job_title_ar' => 'منسقة فعاليات',
            'job_title_en' => 'Event Coordinator',
        ])->assertStatus(422);
    }
}
