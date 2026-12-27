<?php

namespace App\Http\Requests\Events;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class StoreEventRequest extends BaseFormRequest
{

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
            'zeffy_form_url' => ['nullable', 'url', 'max:500'],
            'zeffy_campaign_id' => ['nullable', 'string', 'max:150'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'capacity' => ['required', 'integer', 'min:1'],
            'currency' => ['nullable', 'string', 'size:3', 'in:CAD,cad,USD,usd'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::in(EventStatus::values())],
            'schedules' => ['nullable', 'array'],
            'schedules.*.day_number' => ['nullable', 'integer', 'min:1'],
            'schedules.*.start_time' => ['required_with:schedules', 'string', 'max:20'],
            'schedules.*.end_time' => ['required_with:schedules', 'string', 'max:20'],
            'schedules.*.title_ar' => ['required_with:schedules', 'string', 'max:200'],
            'schedules.*.title_en' => ['required_with:schedules', 'string', 'max:200'],
            'schedules.*.speaker_name_ar' => ['nullable', 'string', 'max:150'],
            'schedules.*.speaker_name_en' => ['nullable', 'string', 'max:150'],
            'schedules.*.description_ar' => ['nullable', 'string', 'max:1000'],
            'schedules.*.description_en' => ['nullable', 'string', 'max:1000'],
            'schedules.*.order' => ['nullable', 'integer', 'min:0'],
            'media' => ['nullable', 'array'],
            'media.*.media_type' => ['nullable', 'string', 'in:image,video'],
            'media.*.file_url' => ['required_with:media', 'string', 'max:1000'],
            'media.*.caption_ar' => ['nullable', 'string', 'max:255'],
            'media.*.caption_en' => ['nullable', 'string', 'max:255'],
            'media.*.display_order' => ['nullable', 'integer', 'min:0'],
        ];
    }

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
