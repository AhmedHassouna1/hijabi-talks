<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HeroSlideResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', $request->query('locale', app()->getLocale()));

        return [
            'id' => $this->id,
            'image_url' => $this->getResolvedImageUrl(),
            'raw_image_url' => $this->image_url,
            'caption' => $this->getLocalizedCaption($locale),
            'caption_ar' => $this->caption_ar,
            'caption_en' => $this->caption_en,
            'display_order' => $this->display_order,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
