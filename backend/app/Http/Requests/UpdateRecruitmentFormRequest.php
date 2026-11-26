<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateRecruitmentFormRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title_ar' => ['required', 'string', 'max:200'],
            'title_en' => ['required', 'string', 'max:200'],
            'description_ar' => ['nullable', 'string', 'max:1000'],
            'description_en' => ['nullable', 'string', 'max:1000'],
            'closed_message_ar' => ['nullable', 'string', 'max:1000'],
            'closed_message_en' => ['nullable', 'string', 'max:1000'],
            'is_open' => ['sometimes', 'boolean'],
            'fields' => ['present', 'array'],
            'fields.*.id' => ['nullable', 'string', 'max:80'],
            'fields.*.key' => ['nullable', 'string', 'max:60'],
            'fields.*.type' => ['required', 'string', 'in:text,textarea,email,phone,select,radio,checkbox,file'],
            'fields.*.label_ar' => ['required', 'string', 'max:200'],
            'fields.*.label_en' => ['required', 'string', 'max:200'],
            'fields.*.placeholder_ar' => ['nullable', 'string', 'max:200'],
            'fields.*.placeholder_en' => ['nullable', 'string', 'max:200'],
            'fields.*.required' => ['sometimes', 'boolean'],
            'fields.*.order' => ['sometimes', 'integer', 'min:0'],
            'fields.*.options' => ['nullable', 'array'],
            'fields.*.options.*.value' => ['required_with:fields.*.options', 'string', 'max:100'],
            'fields.*.options.*.label_ar' => ['required_with:fields.*.options', 'string', 'max:150'],
            'fields.*.options.*.label_en' => ['required_with:fields.*.options', 'string', 'max:150'],
        ];
    }
}
