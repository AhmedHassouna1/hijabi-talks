<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\ContactMessageStatus;
use App\Enums\SettingGroup;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Cms\StorePartnerRequest;
use App\Http\Requests\Cms\UpdateContactMessageStatusRequest;
use App\Http\Requests\Cms\UpdatePartnerRequest;
use App\Http\Requests\Cms\UpdateSiteSettingsRequest;
use App\Http\Resources\ContactMessageResource;
use App\Http\Resources\PartnerResource;
use App\Http\Resources\SiteSettingResource;
use App\Models\ContactMessage;
use App\Models\Partner;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminCmsController extends BaseApiController
{
    /**
     * Get all site settings grouped.
     */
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

    /**
     * Bulk update site settings.
     */
    public function updateSettings(UpdateSiteSettingsRequest $request): JsonResponse
    {
        $payload = $request->validated()['settings'];

        DB::transaction(function () use ($payload) {
            // Handle both associative map: {"key": value} and array of items: [{"key": "...", "value": ...}]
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

    /**
     * Get all partners (including inactive).
     */
    public function getPartners(Request $request): JsonResponse
    {
        $partners = Partner::ordered()->get();

        return $this->successResponse(
            PartnerResource::collection($partners),
            'Partners list retrieved successfully'
        );
    }

    /**
     * Store a new partner.
     */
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

    /**
     * Update an existing partner.
     */
    public function updatePartner(UpdatePartnerRequest $request, Partner $partner): JsonResponse
    {
        $partner->update($request->validated());

        return $this->successResponse(
            new PartnerResource($partner),
            'تم تحديث بيانات الشريك بنجاح / Partner updated successfully'
        );
    }

    /**
     * Delete a partner.
     */
    public function deletePartner(Partner $partner): JsonResponse
    {
        $partner->delete();

        return $this->successResponse(
            null,
            'تم حذف الشريك بنجاح / Partner deleted successfully'
        );
    }

    /**
     * Get paginated contact messages with filter and search.
     */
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

    /**
     * Get a single contact message details and mark as read if unread.
     */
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

    /**
     * Update contact message status & admin notes.
     */
    public function updateMessageStatus(UpdateContactMessageStatusRequest $request, ContactMessage $message): JsonResponse
    {
        $message->update($request->validated());

        return $this->successResponse(
            new ContactMessageResource($message),
            'تم تحديث حالة الرسالة بنجاح / Message status updated successfully'
        );
    }

    /**
     * Delete a contact message.
     */
    public function deleteMessage(ContactMessage $message): JsonResponse
    {
        $message->delete();

        return $this->successResponse(
            null,
            'تم حذف الرسالة بنجاح / Message deleted successfully'
        );
    }
}
