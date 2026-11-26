<?php

namespace App\Http\Requests\Cms;

use App\Enums\ContactMessageStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class UpdateContactMessageStatusRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(ContactMessageStatus::values())],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}
