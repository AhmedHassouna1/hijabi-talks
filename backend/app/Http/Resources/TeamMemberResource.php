<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TeamMemberResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');
        $profile = $this->teamProfile;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role->value,
            'role_label' => [
                'ar' => $this->role->labelAr(),
                'en' => $this->role->labelEn(),
            ],
            'status' => $this->status->value,
            'avatar' => $this->avatar,
            'last_login_at' => $this->last_login_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
            'profile' => $profile ? [
                'job_title_ar' => $profile->job_title_ar,
                'job_title_en' => $profile->job_title_en,
                'job_title' => $isAr ? $profile->job_title_ar : $profile->job_title_en,
                'department' => $profile->department->value,
                'department_label' => [
                    'ar' => $profile->department->labelAr(),
                    'en' => $profile->department->labelEn(),
                ],
                'department_color' => $profile->department->color(),
                'bio_ar' => $profile->bio_ar,
                'bio_en' => $profile->bio_en,
                'bio' => $isAr ? $profile->bio_ar : $profile->bio_en,
                'emergency_contact' => $profile->emergency_contact,
                'is_lead' => $profile->is_lead,
            ] : null,
            'assigned_events_count' => $this->assignedEvents?->count() ?? 0,
            'assigned_events' => $this->whenLoaded('assignedEvents', function () use ($isAr) {
                return $this->assignedEvents->map(function ($event) use ($isAr) {
                    return [
                        'id' => $event->id,
                        'slug' => $event->slug,
                        'title' => $isAr ? $event->title_ar : $event->title_en,
                        'title_ar' => $event->title_ar,
                        'title_en' => $event->title_en,
                        'start_date' => $event->start_date?->toISOString(),
                        'location_name' => $isAr ? $event->location_name_ar : $event->location_name_en,
                        'status' => $event->status->value,
                        'role_in_event' => $event->pivot?->role_in_event,
                        'notes' => $event->pivot?->notes,
                        'assigned_at' => $event->pivot?->assigned_at,
                    ];
                });
            }),
        ];
    }
}
