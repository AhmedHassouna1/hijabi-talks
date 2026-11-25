<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingItemResource extends JsonResource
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
            'ticket_tier_id' => $this->ticket_tier_id,
            'tier_name' => $this->ticketTier ? ($isAr ? $this->ticketTier->name_ar : $this->ticketTier->name_en) : null,
            'quantity' => (int) $this->quantity,
            'unit_price' => (float) $this->unit_price,
            'subtotal' => (float) $this->subtotal,
            'attendee_details' => $this->attendee_details,
            'ticket_tier' => new TicketTierResource($this->whenLoaded('ticketTier')),
        ];
    }
}
