<?php

namespace App\Http\Requests\Admin\Team;

use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class UpdateTeamMemberRequest extends BaseFormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $userId = $this->route('user') instanceof \App\Models\User
            ? $this->route('user')->id
            : $this->route('user');

        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($userId)],
            'phone' => ['nullable', 'string', 'max:50'],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['nullable', Rule::in([UserRole::TeamMember->value, UserRole::Admin->value])],
            'status' => ['nullable', Rule::in(UserStatus::values())],
            'job_title_ar' => ['sometimes', 'required', 'string', 'max:150'],
            'job_title_en' => ['sometimes', 'required', 'string', 'max:150'],
            'department' => ['sometimes', 'required', Rule::in(TeamDepartment::values())],
            'bio_ar' => ['nullable', 'string'],
            'bio_en' => ['nullable', 'string'],
            'emergency_contact' => ['nullable', 'string', 'max:100'],
            'is_lead' => ['nullable', 'boolean'],
        ];
    }
}
