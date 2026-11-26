<?php

namespace App\Http\Requests\Events;

use App\Enums\EventStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class UpdateEventStatusRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'status' => ['required', Rule::in(EventStatus::values())],
        ];
    }
}
