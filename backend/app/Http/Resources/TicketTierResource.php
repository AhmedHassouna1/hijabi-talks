<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketTierResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     */
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');

        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'name_ar' => $this->name_ar,
            'name_en' => $this->name_en,
            'name' => $isAr ? $this->name_ar : $this->name_en,
            'description_ar' => $this->description_ar,
            'description_en' => $this->description_en,
            'description' => $isAr ? $this->description_ar : $this->description_en,
            'price' => (float) $this->price,
            'capacity' => (int) $this->capacity,
            'max_per_order' => (int) $this->max_per_order,
            'reserved_count' => (int) $this->reserved_count,
            'remaining_capacity' => (int) $this->remaining_capacity,
            'is_sold_out' => (bool) $this->is_sold_out,
            'is_sale_open' => (bool) $this->is_sale_open,
            'sales_start_date' => $this->sales_start_date?->toISOString(),
            'sales_end_date' => $this->sales_end_date?->toISOString(),
            'is_active' => (bool) $this->is_active,
            'sort_order' => (int) $this->sort_order,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
