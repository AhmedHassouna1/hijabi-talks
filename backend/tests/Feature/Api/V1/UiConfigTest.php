<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UiConfigTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    /**
     * Test public UI config retrieval for guest visitor.
     */
    public function test_guest_can_fetch_ui_config(): void
    {
        $response = $this->getJson('/api/v1/system/ui-config');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'status',
                'message',
                'data' => [
                    'brand' => [
                        'name',
                        'tagline_ar',
                        'tagline_en',
                        'social_links',
                    ],
                    'public_menu',
                    'dashboard_menu',
                    'feature_flags' => [
                        'ticketing_active',
                        'donations_enabled',
                        'recruitment_open',
                    ],
                    'user_role',
                ],
            ])
            ->assertJson([
                'success' => true,
                'data' => [
                    'user_role' => 'guest',
                    'dashboard_menu' => [],
                ],
            ]);
    }

    /**
     * Test admin user receives full administrative menu sections.
     */
    public function test_admin_receives_admin_dashboard_menu(): void
    {
        $admin = User::where('email', 'admin@hijabitalks.com')->first();
        $token = $admin->createToken('admin-ui-test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/system/ui-config');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'user_role' => 'admin',
                ],
            ]);

        $dashboardMenu = $response->json('data.dashboard_menu');
        $this->assertNotEmpty($dashboardMenu);
        $this->assertGreaterThanOrEqual(3, count($dashboardMenu));
    }

    /**
     * Test team member receives team workspace menu.
     */
    public function test_team_member_receives_team_workspace_menu(): void
    {
        $team = User::where('email', 'team@hijabitalks.com')->first();
        $token = $team->createToken('team-ui-test')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/system/ui-config');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'user_role' => 'team_member',
                ],
            ]);

        $dashboardMenu = $response->json('data.dashboard_menu');
        $this->assertNotEmpty($dashboardMenu);
        $this->assertEquals('Team Workspace', $dashboardMenu[0]['section_en']);
    }
}
