<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\HeroSlide;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HeroSlidesTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_home_cms_returns_only_active_hero_slides_localized(): void
    {
        HeroSlide::create([
            'image_url' => '/images/hero/hijabi-hero-1.jpg',
            'caption_ar' => 'وصف عربي أول',
            'caption_en' => 'First English caption',
            'display_order' => 1,
            'is_active' => true,
        ]);

        HeroSlide::create([
            'image_url' => '/images/hero/hijabi-hero-2.jpg',
            'caption_ar' => 'مخفي',
            'caption_en' => 'Hidden',
            'display_order' => 2,
            'is_active' => false,
        ]);

        $responseAr = $this->getJson('/api/v1/cms/home', ['X-Locale' => 'ar']);
        $responseAr->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(1, 'data.hero_slides')
            ->assertJsonPath('data.hero_slides.0.caption', 'وصف عربي أول');

        $responseEn = $this->getJson('/api/v1/cms/home', ['X-Locale' => 'en']);
        $responseEn->assertOk()
            ->assertJsonCount(1, 'data.hero_slides')
            ->assertJsonPath('data.hero_slides.0.caption', 'First English caption');
    }

    public function test_admin_can_crud_and_upload_hero_slides(): void
    {
        Storage::fake('public');

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        // 1. Upload image
        $uploadResponse = $this->postJson('/api/v1/admin/cms/hero-slides/upload', [
            'file' => UploadedFile::fake()->image('hijabi.jpg', 1600, 900),
        ]);

        $uploadResponse->assertCreated()
            ->assertJsonPath('success', true);

        $uploadedUrl = $uploadResponse->json('data.url');
        $uploadedPath = $uploadResponse->json('data.path');
        Storage::disk('public')->assertExists($uploadedPath);

        // 2. Create hero slide
        $createResponse = $this->postJson('/api/v1/admin/cms/hero-slides', [
            'image_url' => $uploadedUrl,
            'caption_ar' => 'فعالية ملهمة',
            'caption_en' => 'Inspiring Event',
            'is_active' => true,
        ]);

        $createResponse->assertCreated()
            ->assertJsonPath('data.caption_ar', 'فعالية ملهمة')
            ->assertJsonPath('data.is_active', true);

        $slideId = $createResponse->json('data.id');

        // 3. List hero slides
        $this->getJson('/api/v1/admin/cms/hero-slides')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // 4. Update hero slide
        $this->putJson("/api/v1/admin/cms/hero-slides/{$slideId}", [
            'is_active' => false,
            'caption_en' => 'Updated Caption',
        ])->assertOk()
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.caption_en', 'Updated Caption');

        // 5. Delete hero slide
        $this->deleteJson("/api/v1/admin/cms/hero-slides/{$slideId}")
            ->assertOk();

        $this->assertDatabaseMissing('hero_slides', ['id' => $slideId]);
    }

    public function test_non_admin_cannot_manage_hero_slides(): void
    {
        $user = User::factory()->create([
            'role' => UserRole::Visitor,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/cms/hero-slides')->assertForbidden();
        $this->postJson('/api/v1/admin/cms/hero-slides', [
            'image_url' => 'https://example.com/photo.jpg',
        ])->assertForbidden();
    }

    public function test_admin_can_toggle_featured_event_card_visibility_in_home_cms(): void
    {
        \App\Models\SiteSetting::create([
            'group' => \App\Enums\SettingGroup::Hero->value,
            'key' => 'hero_show_featured_event',
            'type' => 'boolean',
            'value' => ['ar' => true, 'en' => true],
        ]);

        $admin = User::factory()->create([
            'role' => UserRole::Admin,
            'status' => UserStatus::Active,
        ]);

        Sanctum::actingAs($admin);

        $this->putJson('/api/v1/admin/cms/settings', [
            'settings' => [
                'hero_show_featured_event' => ['ar' => false, 'en' => false],
            ],
        ])->assertOk();

        $this->getJson('/api/v1/cms/home', ['X-Locale' => 'en'])
            ->assertOk()
            ->assertJsonPath('data.hero.hero_show_featured_event', false);

        $this->getJson('/api/v1/cms/home', ['X-Locale' => 'ar'])
            ->assertOk()
            ->assertJsonPath('data.hero.hero_show_featured_event', false);
    }
}
