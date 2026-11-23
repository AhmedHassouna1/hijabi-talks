<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\ContactMessageStatus;
use App\Enums\SettingGroup;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Cms\StoreContactMessageRequest;
use App\Http\Resources\ContactMessageResource;
use App\Http\Resources\PartnerResource;
use App\Models\ContactMessage;
use App\Models\Partner;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CmsController extends BaseApiController
{
    /**
     * Get home page aggregated content.
     */
    public function home(Request $request): JsonResponse
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        $hero = SiteSetting::getGroupValues(SettingGroup::Hero, $locale);
        $stats = SiteSetting::getGroupValues(SettingGroup::Stats, $locale);
        $about = SiteSetting::getGroupValues(SettingGroup::About, $locale);
        $contact = SiteSetting::getGroupValues(SettingGroup::Contact, $locale);
        $social = SiteSetting::getGroupValues(SettingGroup::Social, $locale);

        $partners = Partner::active()->ordered()->get();

        return $this->successResponse([
            'hero' => $hero,
            'stats' => $stats,
            'about_preview' => [
                'tagline' => $about['tagline'] ?? null,
                'summary' => $about['summary'] ?? null,
                'story_short' => $about['story_short'] ?? null,
            ],
            'partners' => PartnerResource::collection($partners),
            'contact_preview' => [
                'email' => $contact['email'] ?? null,
                'phone' => $contact['phone'] ?? null,
                'location' => $contact['location'] ?? null,
            ],
            'social_links' => $social,
        ], 'Home page CMS data retrieved successfully');
    }

    /**
     * Get detailed about page content.
     */
    public function about(Request $request): JsonResponse
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        $about = SiteSetting::getGroupValues(SettingGroup::About, $locale);
        $stats = SiteSetting::getGroupValues(SettingGroup::Stats, $locale);
        $partners = Partner::active()->ordered()->get();

        return $this->successResponse([
            'about' => $about,
            'stats' => $stats,
            'partners' => PartnerResource::collection($partners),
        ], 'About page CMS data retrieved successfully');
    }

    /**
     * Get contact info and social channels.
     */
    public function contactInfo(Request $request): JsonResponse
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        $contact = SiteSetting::getGroupValues(SettingGroup::Contact, $locale);
        $social = SiteSetting::getGroupValues(SettingGroup::Social, $locale);

        return $this->successResponse([
            'contact_info' => $contact,
            'social_links' => $social,
        ], 'Contact information retrieved successfully');
    }

    /**
     * Store an incoming contact message.
     */
    public function submitContact(StoreContactMessageRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['status'] = ContactMessageStatus::Unread;
        $validated['ip_address'] = $request->ip();

        $message = ContactMessage::create($validated);

        return $this->successResponse(
            new ContactMessageResource($message),
            'تم إرسال رسالتك بنجاح وسيتواصل معك فريقنا قريباً / Your message has been sent successfully',
            201
        );
    }
}
