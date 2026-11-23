<?php

namespace Tests\Feature\Api\V1;

use App\Enums\ContactMessageStatus;
use App\Models\ContactMessage;
use App\Models\Partner;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CmsTest extends TestCase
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
     * Test public home CMS data retrieval.
     */
    public function test_guest_can_fetch_home_cms_data(): void
    {
        $response = $this->getJson('/api/v1/cms/home');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    'hero' => ['hero_title', 'hero_subtitle', 'hero_badge'],
                    'stats' => ['events_count', 'attendees_count', 'satisfaction_rate'],
                    'about_preview' => ['tagline', 'summary'],
                    'partners',
                    'contact_preview' => ['email', 'phone', 'location'],
                    'social_links',
                ],
            ]);
    }

    /**
     * Test public about page CMS data retrieval.
     */
    public function test_guest_can_fetch_about_cms_data(): void
    {
        $response = $this->getJson('/api/v1/cms/about');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    'about' => ['vision', 'mission', 'values', 'summary'],
                    'stats',
                    'partners',
                ],
            ]);
    }

    /**
     * Test public contact info retrieval.
     */
    public function test_guest_can_fetch_contact_info(): void
    {
        $response = $this->getJson('/api/v1/cms/contact-info');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'data' => [
                    'contact_info' => ['email', 'phone', 'location', 'working_hours'],
                    'social_links',
                ],
            ]);
    }

    /**
     * Test visitor can submit a valid contact message.
     */
    public function test_visitor_can_submit_contact_message(): void
    {
        $payload = [
            'name' => 'فاطمة الزهراء',
            'email' => 'fatima@example.com',
            'phone' => '+966551234567',
            'subject' => 'استفسار بخصوص التطوع في الفعالية القادمة',
            'message' => 'السلام عليكم، أود معرفة الشروط والمتطلبات للتطوع في الفعالية السنوية القادمة.',
        ];

        $response = $this->postJson('/api/v1/cms/contact', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'name' => 'فاطمة الزهراء',
                    'email' => 'fatima@example.com',
                    'status' => ContactMessageStatus::Unread->value,
                ],
            ]);

        $this->assertDatabaseHas('contact_messages', [
            'email' => 'fatima@example.com',
            'status' => ContactMessageStatus::Unread->value,
        ]);
    }

    /**
     * Test contact submission validation failure.
     */
    public function test_contact_submission_fails_on_invalid_data(): void
    {
        $response = $this->postJson('/api/v1/cms/contact', [
            'name' => '',
            'email' => 'invalid-email',
            'subject' => '',
            'message' => 'short',
        ]);

        $response->assertStatus(422)
            ->assertJson([
                'success' => false,
            ])
            ->assertJsonValidationErrors(['name', 'email', 'subject', 'message']);
    }

    /**
     * Test contact submission rate limiting.
     */
    public function test_contact_submission_rate_limiting(): void
    {
        $payload = [
            'name' => 'مختبر السرعة',
            'email' => 'speed@example.com',
            'subject' => 'رسالة اختبار التردد',
            'message' => 'هذه رسالة اختبار للتأكد من عمل حماية تقييد الطلبات المتكررة rate limiter.',
        ];

        // 5 allowed per minute
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/cms/contact', $payload);
        }

        // 6th attempt should be blocked with 429
        $response = $this->postJson('/api/v1/cms/contact', $payload);
        $response->assertStatus(429);
    }

    /**
     * Test unauthorized access to admin CMS is blocked.
     */
    public function test_unauthorized_user_cannot_access_admin_cms(): void
    {
        // Guest
        $response = $this->getJson('/api/v1/admin/cms/settings');
        $response->assertStatus(401);

        // Visitor role
        $visitorResponse = $this->actingAs($this->visitor, 'sanctum')
            ->getJson('/api/v1/admin/cms/settings');
        $visitorResponse->assertStatus(403);
    }

    /**
     * Test admin can fetch and update site settings.
     */
    public function test_admin_can_retrieve_and_update_site_settings(): void
    {
        $getResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/cms/settings');

        $getResponse->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'settings',
                    'raw',
                ],
            ]);

        // Update settings
        $updatePayload = [
            'settings' => [
                'hero_title' => [
                    'ar' => 'عنوان محدث بواسطة المشرف',
                    'en' => 'Updated Hero Title by Admin',
                ],
            ],
        ];

        $putResponse = $this->actingAs($this->admin, 'sanctum')
            ->putJson('/api/v1/admin/cms/settings', $updatePayload);

        $putResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $setting = SiteSetting::where('key', 'hero_title')->first();
        $this->assertEquals('عنوان محدث بواسطة المشرف', $setting->value['ar']);
    }

    /**
     * Test admin can perform CRUD operations on partners.
     */
    public function test_admin_can_manage_partners_crud(): void
    {
        // 1. List
        $listResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/cms/partners');
        $listResponse->assertStatus(200);

        // 2. Create
        $createPayload = [
            'name_ar' => 'شريك جديد للتطوير',
            'name_en' => 'New Development Partner',
            'logo_url' => 'https://example.com/partner-logo.png',
            'website_url' => 'https://partner-new.org',
            'display_order' => 10,
            'is_active' => true,
        ];

        $createResponse = $this->actingAs($this->admin, 'sanctum')
            ->postJson('/api/v1/admin/cms/partners', $createPayload);

        $createResponse->assertStatus(201)
            ->assertJson([
                'data' => [
                    'name_ar' => 'شريك جديد للتطوير',
                ],
            ]);

        $partnerId = $createResponse->json('data.id');

        // 3. Update
        $updateResponse = $this->actingAs($this->admin, 'sanctum')
            ->putJson("/api/v1/admin/cms/partners/{$partnerId}", [
                'name_ar' => 'شريك معدل الاسم',
                'is_active' => false,
            ]);

        $updateResponse->assertStatus(200)
            ->assertJson([
                'data' => [
                    'name_ar' => 'شريك معدل الاسم',
                    'is_active' => false,
                ],
            ]);

        // 4. Delete
        $deleteResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/cms/partners/{$partnerId}");

        $deleteResponse->assertStatus(200);
        $this->assertDatabaseMissing('partners', ['id' => $partnerId]);
    }

    /**
     * Test admin can manage contact messages (list, view, update status, delete).
     */
    public function test_admin_can_manage_contact_messages(): void
    {
        $message = ContactMessage::where('status', ContactMessageStatus::Unread->value)->firstOrFail();

        // 1. List messages
        $listResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson('/api/v1/admin/cms/messages');

        $listResponse->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'messages',
                    'pagination',
                    'unread_count',
                ],
            ]);

        // 2. View message details (auto-marks read)
        $detailResponse = $this->actingAs($this->admin, 'sanctum')
            ->getJson("/api/v1/admin/cms/messages/{$message->id}");

        $detailResponse->assertStatus(200)
            ->assertJson([
                'data' => [
                    'id' => $message->id,
                    'status' => ContactMessageStatus::Read->value,
                ],
            ]);

        $this->assertDatabaseHas('contact_messages', [
            'id' => $message->id,
            'status' => ContactMessageStatus::Read->value,
        ]);

        // 3. Update status and add admin notes
        $statusResponse = $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/v1/admin/cms/messages/{$message->id}/status", [
                'status' => ContactMessageStatus::Replied->value,
                'admin_notes' => 'تم التواصل مع المرسلة عبر الهاتف والبريد.',
            ]);

        $statusResponse->assertStatus(200)
            ->assertJson([
                'data' => [
                    'status' => ContactMessageStatus::Replied->value,
                    'admin_notes' => 'تم التواصل مع المرسلة عبر الهاتف والبريد.',
                ],
            ]);

        // 4. Delete message
        $deleteResponse = $this->actingAs($this->admin, 'sanctum')
            ->deleteJson("/api/v1/admin/cms/messages/{$message->id}");

        $deleteResponse->assertStatus(200);
        $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);
    }
}
