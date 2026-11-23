<?php

namespace App\Http\Requests\Cms;

use App\Enums\ContactMessageStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class UpdateContactMessageStatusRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(ContactMessageStatus::values())],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
