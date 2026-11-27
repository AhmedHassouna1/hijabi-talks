<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{

    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');

        return [
            'id' => $this->id,
            'booking_number' => $this->booking_number,
            'event_id' => $this->event_id,
            'event' => new EventResource($this->whenLoaded('event')),
            'customer_name' => $this->customer_name,
            'customer_email' => $this->customer_email,
            'customer_phone' => $this->customer_phone,
            'total_quantity' => (int) $this->total_quantity,
            'total_amount' => (float) $this->total_amount,
            'currency' => $this->currency,
            'status' => $this->status->value,
            'status_label' => $this->status->label($isAr ? 'ar' : 'en'),
            'status_color' => $this->status->color(),
            'is_complimentary' => (bool) $this->is_complimentary,
            'granted_by_name' => $this->whenLoaded('grantedBy', fn () => $this->grantedBy?->name),
            'expires_at' => $this->expires_at?->toISOString(),
            'is_expired' => (bool) $this->is_expired,
            'notes' => $this->notes,
            'items' => BookingItemResource::collection($this->whenLoaded('items')),
            'tickets' => TicketResource::collection($this->whenLoaded('tickets')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
