<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitApplicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'applicant_name' => ['required', 'string', 'min:2', 'max:120'],
            'applicant_email' => ['required', 'email:rfc', 'max:180'],
            'applicant_phone' => ['nullable', 'string', 'max:30'],
            'answers' => ['nullable'],
            'files.*' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,jpeg,png', 'max:5120'],
        ];
    }
}
