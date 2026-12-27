<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class StoreHeroSlideRequest extends BaseFormRequest
{
    public function rules(): array
    {
        return [
            'image_url' => ['required', 'string', 'max:2048'],
            'caption_ar' => ['nullable', 'string', 'max:255'],
            'caption_en' => ['nullable', 'string', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'image_url.required' => 'رابط الصورة مطلوب / Image URL is required',
            'image_url.max' => 'رابط الصورة طويل جداً / Image URL is too long',
        ];
    }
}
