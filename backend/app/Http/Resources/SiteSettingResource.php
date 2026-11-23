<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SiteSettingResource extends JsonResource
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
            'group' => $this->group instanceof \BackedEnum ? $this->group->value : $this->group,
            'key' => $this->key,
            'type' => $this->type,
            'value' => $this->value,
            'localized_value' => $this->getLocalizedValue($locale),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
