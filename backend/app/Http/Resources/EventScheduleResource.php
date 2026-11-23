<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventScheduleResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'day_number' => $this->day_number,
            'start_time' => $this->start_time,
            'end_time' => $this->end_time,
            'title' => $this->getLocalizedTitle($locale),
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'speaker_name' => $this->getLocalizedSpeakerName($locale),
            'speaker_name_ar' => $this->speaker_name_ar,
            'speaker_name_en' => $this->speaker_name_en,
            'description' => $this->getLocalizedDescription($locale),
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'order' => $this->order,
        ];
    }
}
