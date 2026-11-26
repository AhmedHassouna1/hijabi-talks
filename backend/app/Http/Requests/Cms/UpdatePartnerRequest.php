<?php

namespace App\Http\Requests\Cms;

use App\Http\Requests\BaseFormRequest;

class UpdatePartnerRequest extends BaseFormRequest
{

    public function rules(): array
    {
        return [
            'name_ar' => ['sometimes', 'required', 'string', 'max:150'],
            'name_en' => ['sometimes', 'required', 'string', 'max:150'],
            'logo_url' => ['sometimes', 'required', 'string', 'max:500'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'display_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }
}
