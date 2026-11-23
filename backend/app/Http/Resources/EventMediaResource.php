<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventMediaResource extends JsonResource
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
            'media_type' => $this->media_type,
            'file_url' => $this->file_url,
            'caption' => $this->getLocalizedCaption($locale),
            'caption_ar' => $this->caption_ar,
            'caption_en' => $this->caption_en,
            'display_order' => $this->display_order,
        ];
    }
}
