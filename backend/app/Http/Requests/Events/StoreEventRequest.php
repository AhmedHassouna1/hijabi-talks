<?php

namespace App\Http\Requests\Events;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class StoreEventRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title_ar' => ['required', 'string', 'max:200'],
            'title_en' => ['required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:200', 'unique:events,slug'],
            'summary_ar' => ['nullable', 'string', 'max:600'],
            'summary_en' => ['nullable', 'string', 'max:600'],
            'description_ar' => ['required', 'string'],
            'description_en' => ['required', 'string'],
            'category' => ['required', Rule::in(EventCategory::values())],
            'cover_image' => ['required', 'string', 'max:1000'],
            'location_name_ar' => ['required', 'string', 'max:150'],
            'location_name_en' => ['required', 'string', 'max:150'],
            'address_ar' => ['nullable', 'string', 'max:255'],
            'address_en' => ['nullable', 'string', 'max:255'],
            'google_maps_url' => ['nullable', 'url', 'max:500'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'capacity' => ['required', 'integer', 'min:1'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::in(EventStatus::values())],
        ];
    }

    /**
     * Custom messages.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title_ar.required' => 'عنوان الفعالية بالعربية مطلوب / Arabic title is required',
            'title_en.required' => 'عنوان الفعالية بالإنجليزية مطلوب / English title is required',
            'description_ar.required' => 'وصف الفعالية بالعربية مطلوب / Arabic description is required',
            'description_en.required' => 'وصف الفعالية بالإنجليزية مطلوب / English description is required',
            'start_date.required' => 'تاريخ بدء الفعالية مطلوب / Start date is required',
            'end_date.required' => 'تاريخ انتهاء الفعالية مطلوب / End date is required',
            'end_date.after_or_equal' => 'تاريخ الانتهاء يجب أن يكون مساوياً أو بعد تاريخ البدء / End date must be after or equal to start date',
            'capacity.min' => 'الطاقة الاستيعابية يجب أن تكون شخصاً واحداً على الأقل / Capacity must be at least 1',
        ];
    }
}
