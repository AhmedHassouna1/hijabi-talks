<?php

namespace App\Http\Requests\Events;

use App\Http\Requests\BaseFormRequest;

class StoreEventMediaRequest extends BaseFormRequest
{
    public function rules(): array
    {
        return [
            'media_type' => ['nullable', 'string', 'in:image,video'],
            'file_url' => ['required', 'string', 'max:1000'],
            'caption_ar' => ['nullable', 'string', 'max:255'],
            'caption_en' => ['nullable', 'string', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
