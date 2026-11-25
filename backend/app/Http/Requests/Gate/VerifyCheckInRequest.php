<?php

namespace App\Http\Requests\Gate;

use App\Http\Requests\BaseFormRequest;

class VerifyCheckInRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ticket_code' => ['required', 'string', 'max:64'],
            'security_hash' => ['nullable', 'string', 'max:128'],
            'event_id' => ['nullable', 'integer', 'exists:events,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'ticket_code.required' => 'Ticket code is required for validation.',
            'event_id.exists' => 'The selected event does not exist.',
        ];
    }
}
