<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\ContactMessageStatus;
use App\Enums\SettingGroup;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Cms\StoreHeroSlideRequest;
use App\Http\Requests\Cms\StorePartnerRequest;
use App\Http\Requests\Cms\UpdateContactMessageStatusRequest;
use App\Http\Requests\Cms\UpdateHeroSlideRequest;
use App\Http\Requests\Cms\UpdatePartnerRequest;
use App\Http\Requests\Cms\UpdateSiteSettingsRequest;
use App\Http\Requests\Cms\UploadHeroSlideRequest;
use App\Http\Resources\ContactMessageResource;
use App\Http\Resources\HeroSlideResource;
use App\Http\Resources\PartnerResource;
use App\Http\Resources\SiteSettingResource;
use App\Models\ContactMessage;
use App\Models\HeroSlide;
use App\Models\Partner;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class AdminCmsController extends BaseApiController
{

    public function getSettings(Request $request): JsonResponse
    {
        $settings = SiteSetting::all();

        $grouped = [];
        foreach ($settings as $setting) {
            $groupName = $setting->group instanceof \BackedEnum ? $setting->group->value : $setting->group;
            $grouped[$groupName][$setting->key] = [
                'id' => $setting->id,
                'key' => $setting->key,
                'type' => $setting->type,
                'value' => $setting->value,
            ];
        }

        return $this->successResponse([
            'settings' => $grouped,
            'raw' => SiteSettingResource::collection($settings),
        ], 'Site settings retrieved successfully');
    }

    public function updateSettings(UpdateSiteSettingsRequest $request): JsonResponse
    {
        $payload = $request->validated()['settings'];

        DB::transaction(function () use ($payload) {

            if (isset($payload[0]) && is_array($payload[0]) && isset($payload[0]['key'])) {
                foreach ($payload as $item) {
                    SiteSetting::where('key', $item['key'])->update(['value' => $item['value']]);
                }
            } else {
                foreach ($payload as $key => $value) {
                    SiteSetting::where('key', $key)->update(['value' => $value]);
                }
            }
        });

        $updated = SiteSetting::all();

        return $this->successResponse(
            SiteSettingResource::collection($updated),
            'تم تحديث الإعدادات بنجاح / Settings updated successfully'
        );
    }

    public function getPartners(Request $request): JsonResponse
    {
        $partners = Partner::ordered()->get();

        return $this->successResponse(
            PartnerResource::collection($partners),
            'Partners list retrieved successfully'
        );
    }

    public function storePartner(StorePartnerRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['display_order'] = $validated['display_order'] ?? (Partner::max('display_order') + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $partner = Partner::create($validated);

        return $this->successResponse(
            new PartnerResource($partner),
            'تم إضافة الشريك بنجاح / Partner created successfully',
            201
        );
    }

    public function updatePartner(UpdatePartnerRequest $request, Partner $partner): JsonResponse
    {
        $partner->update($request->validated());

        return $this->successResponse(
            new PartnerResource($partner),
            'تم تحديث بيانات الشريك بنجاح / Partner updated successfully'
        );
    }

    public function deletePartner(Partner $partner): JsonResponse
    {
        $partner->delete();

        return $this->successResponse(
            null,
            'تم حذف الشريك بنجاح / Partner deleted successfully'
        );
    }

    public function getMessages(Request $request): JsonResponse
    {
        $query = ContactMessage::query()->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->query('per_page', 15), 100);
        $messages = $query->paginate($perPage);

        $unreadCount = ContactMessage::where('status', ContactMessageStatus::Unread->value)->count();

        return $this->successResponse([
            'messages' => ContactMessageResource::collection($messages->items()),
            'pagination' => [
                'total' => $messages->total(),
                'per_page' => $messages->perPage(),
                'current_page' => $messages->currentPage(),
                'last_page' => $messages->lastPage(),
            ],
            'unread_count' => $unreadCount,
        ], 'Contact messages retrieved successfully');
    }

    public function getMessage(ContactMessage $message): JsonResponse
    {
        if ($message->status === ContactMessageStatus::Unread) {
            $message->update(['status' => ContactMessageStatus::Read]);
        }

        return $this->successResponse(
            new ContactMessageResource($message),
            'Message details retrieved successfully'
        );
    }

    public function updateMessageStatus(UpdateContactMessageStatusRequest $request, ContactMessage $message): JsonResponse
    {
        $message->update($request->validated());

        return $this->successResponse(
            new ContactMessageResource($message),
            'تم تحديث حالة الرسالة بنجاح / Message status updated successfully'
        );
    }

    public function deleteMessage(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return $this->successResponse(
            null,
            'تم حذف الرسالة بنجاح / Message deleted successfully'
        );
    }

    public function getHeroSlides(Request $request): JsonResponse
    {
        $slides = HeroSlide::ordered()->get();

        return $this->successResponse(
            HeroSlideResource::collection($slides),
            'Hero slides retrieved successfully'
        );
    }

    public function uploadHeroSlide(UploadHeroSlideRequest $request): JsonResponse
    {
        $path = Storage::disk('public')->putFile('cms/hero', $request->file('file'));
        $url = url('storage/' . $path);

        return $this->successResponse([
            'url' => $url,
            'path' => $path,
        ], 'تم رفع صورة الواجهة بنجاح / Hero image uploaded successfully', 201);
    }

    public function storeHeroSlide(StoreHeroSlideRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $validated['display_order'] = $validated['display_order'] ?? ((HeroSlide::max('display_order') ?? 0) + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $slide = HeroSlide::create($validated);

        return $this->successResponse(
            new HeroSlideResource($slide),
            'تمت إضافة صورة الواجهة بنجاح / Hero slide created successfully',
            201
        );
    }

    public function updateHeroSlide(UpdateHeroSlideRequest $request, HeroSlide $heroSlide): JsonResponse
    {
        $heroSlide->update($request->validated());

        return $this->successResponse(
            new HeroSlideResource($heroSlide),
            'تم تحديث صورة الواجهة بنجاح / Hero slide updated successfully'
        );
    }

    public function deleteHeroSlide(HeroSlide $heroSlide): JsonResponse
    {
        $rawUrl = $heroSlide->image_url;
        $storagePrefix = url('storage') . '/';

        if (str_starts_with($rawUrl, $storagePrefix)) {
            $relativePath = substr($rawUrl, strlen($storagePrefix));
            if (str_starts_with($relativePath, 'cms/hero/')) {
                Storage::disk('public')->delete($relativePath);
            }
        }

        $heroSlide->delete();

        return $this->successResponse(
            null,
            'تم حذف صورة الواجهة بنجاح / Hero slide deleted successfully'
        );
    }
}
