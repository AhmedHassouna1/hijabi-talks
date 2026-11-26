<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class StorePartnerRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'name_ar' => ['required', 'string', 'max:150'],
            'name_en' => ['required', 'string', 'max:150'],
            'logo_url' => ['required', 'string', 'max:500'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'name_ar.required' => 'اسم الشريك بالعربية مطلوب / Arabic name is required',
            'name_en.required' => 'اسم الشريك بالإنجليزية مطلوب / English name is required',
            'logo_url.required' => 'رابط الشعار مطلوب / Logo URL is required',
            'website_url.url' => 'رابط الموقع يجب أن يكون رابطاً صالحاً / Invalid website URL',
        ];
    }
}
