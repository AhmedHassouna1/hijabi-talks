<?php

namespace App\Http\Requests\Events;

use App\Enums\EventCategory;
use App\Enums\EventStatus;
use App\Http\Requests\BaseFormRequest;
use Illuminate\Validation\Rule;

class UpdateEventRequest extends BaseFormRequest
{

    public function rules(): array
    {
        $eventId = $this->route('event') ? (is_object($this->route('event')) ? $this->route('event')->id : $this->route('event')) : null;

        return [
            'title_ar' => ['sometimes', 'required', 'string', 'max:200'],
            'title_en' => ['sometimes', 'required', 'string', 'max:200'],
            'slug' => ['nullable', 'string', 'max:200', Rule::unique('events', 'slug')->ignore($eventId)],
            'summary_ar' => ['nullable', 'string', 'max:600'],
            'summary_en' => ['nullable', 'string', 'max:600'],
            'description_ar' => ['sometimes', 'required', 'string'],
            'description_en' => ['sometimes', 'required', 'string'],
            'category' => ['sometimes', 'required', Rule::in(EventCategory::values())],
            'cover_image' => ['sometimes', 'required', 'string', 'max:1000'],
            'location_name_ar' => ['sometimes', 'required', 'string', 'max:150'],
            'location_name_en' => ['sometimes', 'required', 'string', 'max:150'],
            'address_ar' => ['nullable', 'string', 'max:255'],
            'address_en' => ['nullable', 'string', 'max:255'],
            'google_maps_url' => ['nullable', 'url', 'max:500'],
            'zeffy_form_url' => ['nullable', 'url', 'max:500'],
            'zeffy_campaign_id' => ['nullable', 'string', 'max:150'],
            'start_date' => ['sometimes', 'required', 'date'],
            'end_date' => ['sometimes', 'required', 'date', 'after_or_equal:start_date'],
            'capacity' => ['sometimes', 'required', 'integer', 'min:1'],
            'currency' => ['nullable', 'string', 'size:3', 'in:CAD,cad,USD,usd'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::in(EventStatus::values())],
        ];
    }
}
