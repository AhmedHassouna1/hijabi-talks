<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityAndRbacMatrixTest extends TestCase
{
    use RefreshDatabase;

    private array $adminGetRoutes = [
        '/api/v1/admin/dashboard-stats',
        '/api/v1/admin/cms/settings',
        '/api/v1/admin/cms/partners',
        '/api/v1/admin/cms/messages',
        '/api/v1/admin/events',
        '/api/v1/admin/bookings',
        '/api/v1/admin/payments',
        '/api/v1/admin/donations',
        '/api/v1/admin/donations/stats',
        '/api/v1/admin/recruitment/form',
        '/api/v1/admin/recruitment/applications',
        '/api/v1/admin/reports/overview',
        '/api/v1/admin/reports/export?type=events',
        '/api/v1/admin/team',
        '/api/v1/admin/tasks',
    ];

    public function test_unauthenticated_requests_are_rejected_with_401_across_all_admin_routes(): void
    {
        foreach ($this->adminGetRoutes as $route) {
            $this->getJson($route)->assertStatus(401);
        }
    }

    public function test_visitor_and_team_member_are_forbidden_403_across_all_admin_routes(): void
    {
        $visitor = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $teamMember = User::factory()->create([
            'role' => UserRole::TeamMember,
            'status' => UserStatus::Active,
        ]);

        foreach ([$visitor, $teamMember] as $user) {
            Sanctum::actingAs($user);
            foreach ($this->adminGetRoutes as $route) {
                $this->getJson($route)->assertStatus(403);
            }
        }
    }

    public function test_non_existent_resources_return_clean_404_without_sensitive_leaks(): void
    {
        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        $res = $this->getJson('/api/v1/admin/donations/999999');
        $res->assertStatus(404);
        $this->assertArrayNotHasKey('trace', $res->json() ?? []);
        $this->assertArrayNotHasKey('exception', $res->json() ?? []);
    }
}
