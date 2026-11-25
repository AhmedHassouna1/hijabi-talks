<?php

namespace App\Http\Requests\Bookings;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTicketTierRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name_ar' => ['sometimes', 'required', 'string', 'min:2', 'max:255'],
            'name_en' => ['sometimes', 'required', 'string', 'min:2', 'max:255'],
            'description_ar' => ['nullable', 'string'],
            'description_en' => ['nullable', 'string'],
            'price' => ['sometimes', 'required', 'numeric', 'min:0'],
            'capacity' => ['sometimes', 'required', 'integer', 'min:1'],
            'max_per_order' => ['sometimes', 'required', 'integer', 'min:1', 'max:50'],
            'sales_start_date' => ['nullable', 'date'],
            'sales_end_date' => ['nullable', 'date', 'after_or_equal:sales_start_date'],
            'is_active' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
