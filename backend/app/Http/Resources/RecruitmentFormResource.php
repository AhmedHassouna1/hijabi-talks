<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecruitmentFormResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_ar' => $this->title_ar,
            'title_en' => $this->title_en,
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'closed_message_ar' => $this->closed_message_ar,
            'closed_message_en' => $this->closed_message_en,
            'is_open' => (bool) $this->is_open,
            'fields' => $this->fields ?? [],
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
