<?php

namespace App\Http\Requests;

use App\Services\DonationService;
use Illuminate\Foundation\Http\FormRequest;

class CreateDonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'donor_name' => ['required', 'string', 'min:2', 'max:120'],
            'donor_email' => ['required', 'email:rfc', 'max:180'],
            'donor_phone' => ['nullable', 'string', 'max:30'],
            'is_anonymous' => ['sometimes', 'boolean'],
            'message' => ['nullable', 'string', 'max:500'],
            'amount' => [
                'required',
                'numeric',
                'min:' . DonationService::MIN_AMOUNT,
                'max:' . DonationService::MAX_AMOUNT,
            ],
            'currency' => ['sometimes', 'string', 'size:3', 'in:CAD,cad,USD,usd'],
            'idempotency_key' => ['nullable', 'string', 'max:100'],
            'success_url' => ['nullable', 'url'],
            'cancel_url' => ['nullable', 'url'],
        ];
    }
}
