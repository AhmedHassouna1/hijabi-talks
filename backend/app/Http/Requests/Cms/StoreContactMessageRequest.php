<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class StoreContactMessageRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:30'],
            'subject' => ['required', 'string', 'min:3', 'max:200'],
            'message' => ['required', 'string', 'min:10', 'max:3000'],
        ];
    }

    /**
     * Custom messages for validation errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'الاسم مطلوب / Name is required',
            'email.required' => 'البريد الإلكتروني مطلوب / Email is required',
            'email.email' => 'صيغة البريد الإلكتروني غير صحيحة / Invalid email address',
            'subject.required' => 'عنوان الرسالة مطلوب / Subject is required',
            'message.required' => 'نص الرسالة مطلوب / Message body is required',
            'message.min' => 'نص الرسالة يجب أن لا يقل عن 10 أحرف / Message must be at least 10 characters',
        ];
    }
}
