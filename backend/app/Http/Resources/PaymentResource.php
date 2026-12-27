<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');

        return [
            'id' => $this->id,
            'booking_id' => $this->booking_id,
            'booking_number' => $this->booking?->booking_number,
            'customer_name' => $this->booking?->customer_name,
            'customer_email' => $this->booking?->customer_email,
            'amount' => (float) $this->amount,
            'currency' => $this->currency,
            'status' => $this->status->value,
            'status_label' => $this->status->label($isAr ? 'ar' : 'en'),
            'status_color' => $this->status->color(),
            'payment_method' => $this->payment_method,
            'provider' => $this->provider ?: $this->payment_method,
            'external_transaction_id' => $this->external_transaction_id,
            'stripe_session_id' => $this->stripe_session_id,
            'stripe_payment_intent_id' => $this->stripe_payment_intent_id,
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
