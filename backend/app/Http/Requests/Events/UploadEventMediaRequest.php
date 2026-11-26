<?php

namespace App\Http\Requests\Events;

use App\Http\Requests\BaseFormRequest;

class UploadEventMediaRequest extends BaseFormRequest
{
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'image', 'mimes:jpeg,jpg,png,webp,gif', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'يرجى اختيار ملف صورة للرفع / Please select an image file to upload',
            'file.image' => 'يجب أن يكون الملف صورة صالحة / The uploaded file must be a valid image',
            'file.mimes' => 'الصيغ المدعومة هي: jpeg, jpg, png, webp, gif / Supported formats: jpeg, jpg, png, webp, gif',
            'file.max' => 'حجم الصورة يجب ألا يتجاوز 5 ميجابايت / Image size must not exceed 5MB',
        ];
    }
}
