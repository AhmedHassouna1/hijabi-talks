<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class UpdateSiteSettingsRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'settings' => ['required', 'array'],
            'settings.*' => ['required'],
        ];
    }

    public function messages(): array
    {
        return [
            'settings.required' => 'حقل الإعدادات مطلوب / Settings field is required',
            'settings.array' => 'يجب أن يكون حقل الإعدادات مصفوفة / Settings must be an array or object',
        ];
    }
}
