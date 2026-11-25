<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CheckInLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $ticket = $this->ticket;
        $tier = $ticket?->ticketTier;
        $event = $ticket?->booking?->event;

        return [
            'id' => $this->id,
            'ticket_id' => $this->ticket_id,
            'ticket_code' => $ticket?->ticket_code,
            'attendee_name' => $ticket?->attendee_name,
            'tier_name_ar' => $tier?->name_ar,
            'tier_name_en' => $tier?->name_en,
            'event_id' => $this->event_id,
            'event_title_ar' => $event?->title_ar,
            'event_title_en' => $event?->title_en,
            'status' => $this->status,
            'scanned_at' => $this->scanned_at?->toISOString(),
            'scanner_name' => $this->scanner?->name,
            'notes' => $this->notes,
        ];
    }
}
