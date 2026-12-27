<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class UpdateHeroSlideRequest extends BaseFormRequest
{
    public function rules(): array
    {
        return [
            'image_url' => ['sometimes', 'required', 'string', 'max:2048'],
            'caption_ar' => ['nullable', 'string', 'max:255'],
            'caption_en' => ['nullable', 'string', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
