<?php

namespace Tests\Feature\Api\V1;

use App\Enums\SettingGroup;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\ContactMessageNotificationMail;
use App\Mail\PasswordResetMail;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ProductionReadinessTest extends TestCase
{
    use RefreshDatabase;

    public function test_forgot_password_sends_password_reset_mail_to_existing_user(): void
    {
        Mail::fake();

        $user = User::factory()->create([
            'email' => 'member@hijabitalks.org',
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        $response = $this->postJson('/api/v1/auth/forgot-password', [
            'email' => $user->email,
        ]);

        $response->assertOk()->assertJsonPath('success', true);

        Mail::assertSent(PasswordResetMail::class, function (PasswordResetMail $mail) use ($user) {
            return $mail->hasTo($user->email) && str_contains($mail->resetUrl, urlencode($user->email));
        });
    }

    public function test_contact_submission_sends_notification_to_organization_email(): void
    {
        Mail::fake();

        SiteSetting::create([
            'group' => SettingGroup::Contact,
            'key' => 'email',
            'value' => 'info@hijabitalks.org',
            'type' => 'email',
        ]);

        $response = $this->postJson('/api/v1/cms/contact', [
            'name' => 'Amina Ali',
            'email' => 'amina@example.com',
            'phone' => '+1234567890',
            'subject' => 'Partnership Inquiry',
            'message' => 'We would love to collaborate on the next summit.',
        ]);

        $response->assertCreated()->assertJsonPath('success', true);

        Mail::assertSent(ContactMessageNotificationMail::class, function (ContactMessageNotificationMail $mail) {
            return $mail->hasTo('info@hijabitalks.org')
                && $mail->contactMessage->email === 'amina@example.com';
        });
    }

    public function test_mock_payment_endpoints_are_blocked_in_production_environment(): void
    {
        $this->app->detectEnvironment(fn () => 'production');

        $this->postJson('/api/v1/checkout/mock-complete', [
            'session_id' => 'cs_test_12345',
        ])->assertStatus(403);

        $this->postJson('/api/v1/donations/mock-complete', [
            'session_id' => 'cs_don_12345',
        ])->assertStatus(403);
    }
}
