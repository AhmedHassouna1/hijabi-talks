<?php

namespace App\Http\Requests;

use App\Enums\TeamDepartment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PromoteApplicantRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'department' => ['required', 'string', Rule::in(TeamDepartment::values())],
            'job_title_ar' => ['required', 'string', 'max:120'],
            'job_title_en' => ['required', 'string', 'max:120'],
            'is_lead' => ['sometimes', 'boolean'],
        ];
    }
}
