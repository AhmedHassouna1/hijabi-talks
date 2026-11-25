<?php

namespace App\Http\Requests\Admin\Team;

use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class StoreTeamMemberRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:50'],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['nullable', Rule::in([UserRole::TeamMember->value, UserRole::Admin->value])],
            'status' => ['nullable', Rule::in(UserStatus::values())],
            'job_title_ar' => ['required', 'string', 'max:150'],
            'job_title_en' => ['required', 'string', 'max:150'],
            'department' => ['required', Rule::in(TeamDepartment::values())],
            'bio_ar' => ['nullable', 'string'],
            'bio_en' => ['nullable', 'string'],
            'emergency_contact' => ['nullable', 'string', 'max:100'],
            'is_lead' => ['nullable', 'boolean'],
            'assignments' => ['nullable', 'array'],
            'assignments.*.event_id' => ['required', 'integer', 'exists:events,id'],
            'assignments.*.role_in_event' => ['nullable', 'string', 'max:100'],
            'assignments.*.notes' => ['nullable', 'string'],
        ];
    }
}
