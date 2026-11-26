<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => [
                'required',
                'string',
                'confirmed',
                Password::min(8)
                    ->letters()
                    ->numbers(),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً لدينا / Email is already registered.',
            'password.confirmed' => 'تأكيد كلمة المرور غير متطابق / Password confirmation does not match.',
            'password.min' => 'يجب ألا تقل كلمة المرور عن 8 أحرف / Password must be at least 8 characters.',
        ];
    }
}
