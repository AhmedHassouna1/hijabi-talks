<?php

namespace Tests\Feature\Api\V1;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_visitor_can_register_successfully(): void
    {
        $payload = [
            'name' => 'Sarah Ahmad',
            'email' => 'sarah@example.com',
            'phone' => '+966512345678',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ];

        $response = $this->postJson('/api/v1/auth/register', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'status' => 201,
                'data' => [
                    'user' => [
                        'name' => 'Sarah Ahmad',
                        'email' => 'sarah@example.com',
                        'role' => 'visitor',
                    ],
                    'token_type' => 'Bearer',
                ],
            ]);

        $this->assertDatabaseHas('users', [
            'email' => 'sarah@example.com',
            'role' => 'visitor',
        ]);
    }

    public function test_registration_fails_on_duplicate_email(): void
    {
        $payload = [
            'name' => 'Admin Copy',
            'email' => 'admin@hijabitalks.com',
            'password' => 'Password123',
            'password_confirmation' => 'Password123',
        ];

        $response = $this->postJson('/api/v1/auth/register', $payload);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
                'status' => 422,
            ])
            ->assertJsonStructure(['errors' => ['email']]);
    }

    public function test_user_can_login_with_valid_credentials(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@hijabitalks.com',
            'password' => 'Admin@123456',
        ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'status' => 200,
                'data' => [
                    'user' => [
                        'email' => 'admin@hijabitalks.com',
                        'role' => 'admin',
                    ],
                ],
            ]);

        $this->assertNotEmpty($response->json('data.token'));
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'admin@hijabitalks.com',
            'password' => 'WrongPassword123',
        ]);

        $response->assertStatus(401)
            ->assertJson([
                'success' => false,
                'status' => 401,
            ]);
    }

    public function test_suspended_user_cannot_login(): void
    {
        $suspendedUser = User::create([
            'name' => 'Suspended User',
            'email' => 'suspended@example.com',
            'password' => Hash::make('Password123'),
            'role' => UserRole::Visitor,
            'status' => UserStatus::Suspended,
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'suspended@example.com',
            'password' => 'Password123',
        ]);

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'status' => 403,
            ]);
    }

    public function test_authenticated_user_can_fetch_profile(): void
    {
        $admin = User::where('email', 'admin@hijabitalks.com')->first();
        $token = $admin->createToken('test-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'user' => [
                        'email' => 'admin@hijabitalks.com',
                        'role' => 'admin',
                    ],
                ],
            ]);
    }

    public function test_unauthenticated_request_returns_401(): void
    {
        $response = $this->getJson('/api/v1/auth/me');

        $response->assertStatus(401)
            ->assertJson([
                'success' => false,
                'status' => 401,
            ]);
    }

    public function test_user_can_logout_and_revoke_token(): void
    {
        $user = User::where('email', 'visitor@hijabitalks.com')->first();
        $token = $user->createToken('device-1')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/auth/logout');

        $response->assertStatus(200)
            ->assertJson(['success' => true]);

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $subsequentResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me');

        $subsequentResponse->assertStatus(401);
    }

    public function test_admin_can_access_admin_stats_route(): void
    {
        $admin = User::where('email', 'admin@hijabitalks.com')->first();
        $token = $admin->createToken('admin-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard-stats');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'authorized_as' => 'admin',
                ],
            ]);
    }

    public function test_visitor_cannot_access_admin_stats_route(): void
    {
        $visitor = User::where('email', 'visitor@hijabitalks.com')->first();
        $token = $visitor->createToken('visitor-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/admin/dashboard-stats');

        $response->assertStatus(403)
            ->assertJson([
                'success' => false,
                'status' => 403,
            ]);
    }

    public function test_team_member_can_access_team_preview_route(): void
    {
        $teamMember = User::where('email', 'team@hijabitalks.com')->first();
        $token = $teamMember->createToken('team-token')->plainTextToken;

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/team/tasks-preview');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'authorized_role' => 'team_member',
                ],
            ]);
    }

    public function test_password_reset_cycle_completes_successfully(): void
    {

        $forgotResponse = $this->postJson('/api/v1/auth/forgot-password', [
            'email' => 'visitor@hijabitalks.com',
        ]);

        $forgotResponse->assertStatus(200)
            ->assertJson(['success' => true]);

        $resetToken = $forgotResponse->json('data.reset_token');
        $this->assertNotEmpty($resetToken);

        $resetResponse = $this->postJson('/api/v1/auth/reset-password', [
            'email' => 'visitor@hijabitalks.com',
            'token' => $resetToken,
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ]);

        $resetResponse->assertStatus(200)
            ->assertJson(['success' => true]);

        $loginResponse = $this->postJson('/api/v1/auth/login', [
            'email' => 'visitor@hijabitalks.com',
            'password' => 'NewPassword123',
        ]);

        $loginResponse->assertStatus(200);
    }
}
