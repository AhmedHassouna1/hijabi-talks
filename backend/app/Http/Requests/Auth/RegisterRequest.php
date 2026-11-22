<?php

namespace App\Http\Requests\Auth;

use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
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

    /**
     * Custom validation messages in Arabic and English.
     */
    public function messages(): array
    {
        return [
            'email.unique' => 'البريد الإلكتروني مسجل مسبقاً لدينا / Email is already registered.',
            'password.confirmed' => 'تأكيد كلمة المرور غير متطابق / Password confirmation does not match.',
            'password.min' => 'يجب ألا تقل كلمة المرور عن 8 أحرف / Password must be at least 8 characters.',
        ];
    }
}
