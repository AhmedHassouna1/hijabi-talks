<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');

        $tier = $this->ticketTier;
        $event = $this->booking?->event;

        return [
            'id' => $this->id,
            'ticket_code' => $this->ticket_code,
            'attendee_name' => $this->attendee_name,
            'attendee_email' => $this->attendee_email,
            'status' => $this->status->value,
            'status_label' => $this->status->label($isAr ? 'ar' : 'en'),
            'status_color' => $this->status->color(),
            'security_hash' => $this->security_hash,
            'ticket_tier_id' => $this->ticket_tier_id,
            'tier_name' => $tier ? ($isAr ? $tier->name_ar : $tier->name_en) : null,
            'tier_price' => $tier ? (float) $tier->price : 0.00,
            'booking_number' => $this->booking?->booking_number,
            'event_id' => $event?->id,
            'event_title' => $event ? ($isAr ? $event->title_ar : $event->title_en) : null,
            'event_start_date' => $event?->start_date?->toISOString(),
            'location_name' => $event ? ($isAr ? $event->location_name_ar : $event->location_name_en) : null,
            'used_at' => $this->used_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
