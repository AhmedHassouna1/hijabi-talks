<?php

namespace App\Http\Resources;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventResource extends JsonResource
{

    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->getLocalizedTitle($locale),
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'summary' => $this->getLocalizedSummary($locale),
            'summary_ar' => $this->summary_ar,
            'summary_en' => $this->summary_en,
            'description' => $this->getLocalizedDescription($locale),
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'category' => $this->category instanceof EventCategory ? $this->category->value : $this->category,
            'category_label' => [
                'ar' => $this->category instanceof EventCategory ? $this->category->labelAr() : $this->category,
                'en' => $this->category instanceof EventCategory ? $this->category->labelEn() : $this->category,
            ],
            'cover_image' => $this->cover_image,
            'location_name' => $this->getLocalizedLocationName($locale),
            'location_name_ar' => $this->location_name_ar,
            'location_name_en' => $this->location_name_en,
            'address' => $this->getLocalizedAddress($locale),
            'address_ar' => $this->address_ar,
            'address_en' => $this->address_en,
            'google_maps_url' => $this->google_maps_url,
            'zeffy_form_url' => $this->zeffy_form_url,
            'zeffy_campaign_id' => $this->zeffy_campaign_id,
            'start_date' => $this->start_date?->toIso8601String(),
            'end_date' => $this->end_date?->toIso8601String(),
            'capacity' => $this->capacity,
            'currency' => $this->currency ?: 'CAD',
            'is_featured' => $this->is_featured,
            'status' => $this->status instanceof EventStatus ? $this->status->value : $this->status,
            'status_label' => [
                'ar' => $this->status instanceof EventStatus ? $this->status->labelAr() : $this->status,
                'en' => $this->status instanceof EventStatus ? $this->status->labelEn() : $this->status,
            ],
            'schedules' => EventScheduleResource::collection($this->whenLoaded('schedules')),
            'media' => EventMediaResource::collection($this->whenLoaded('media')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
