<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DonationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'donation_number' => $this->donation_number,
            'donor_name' => $this->is_anonymous ? 'Anonymous' : $this->donor_name,
            'is_anonymous' => (bool) $this->is_anonymous,
            'message' => $this->message,
            'amount' => (float) $this->amount,
            'currency' => $this->currency,
            'payment_method' => $this->payment_method,
            'provider' => $this->provider ?: $this->payment_method,
            'receipt_provider' => $this->receipt_provider ?: 'zeffy',
            'status' => $this->status?->value ?? $this->status,
            'status_label_ar' => $this->status?->label('ar'),
            'status_label_en' => $this->status?->label('en'),
            'status_color' => $this->status?->color(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
