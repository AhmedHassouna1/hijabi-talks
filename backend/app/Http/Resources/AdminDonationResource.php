<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AdminDonationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'donation_number' => $this->donation_number,
            'donor_name' => $this->donor_name,
            'donor_email' => $this->donor_email,
            'donor_phone' => $this->donor_phone,
            'is_anonymous' => (bool) $this->is_anonymous,
            'message' => $this->message,
            'amount' => (float) $this->amount,
            'currency' => $this->currency,
            'payment_method' => $this->payment_method,
            'provider' => $this->provider ?: $this->payment_method,
            'external_transaction_id' => $this->external_transaction_id,
            'receipt_provider' => $this->receipt_provider ?: 'zeffy',
            'status' => $this->status?->value ?? $this->status,
            'status_label_ar' => $this->status?->label('ar'),
            'status_label_en' => $this->status?->label('en'),
            'status_color' => $this->status?->color(),
            'stripe_session_id' => $this->stripe_session_id,
            'stripe_payment_intent_id' => $this->stripe_payment_intent_id,
            'receipt_sent_at' => $this->receipt_sent_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
