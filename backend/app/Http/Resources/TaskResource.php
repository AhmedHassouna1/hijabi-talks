<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');
        $event = $this->event;

        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'event' => $event ? [
                'id' => $event->id,
                'slug' => $event->slug,
                'title' => $isAr ? $event->title_ar : $event->title_en,
                'title_ar' => $event->title_ar,
                'title_en' => $event->title_en,
                'status' => $event->status->value,
            ] : null,
            'title' => $this->title,
            'description' => $this->description,
            'priority' => $this->priority->value,
            'priority_label' => [
                'ar' => $this->priority->labelAr(),
                'en' => $this->priority->labelEn(),
            ],
            'priority_color' => $this->priority->color(),
            'status' => $this->status->value,
            'status_label' => [
                'ar' => $this->status->labelAr(),
                'en' => $this->status->labelEn(),
            ],
            'status_color' => $this->status->color(),
            'due_date' => $this->due_date?->toISOString(),
            'is_overdue' => $this->isOverdue(),
            'completed_at' => $this->completed_at?->toISOString(),
            'created_by' => $this->created_by,
            'creator_name' => $this->creator?->name,
            'assignees' => $this->assignees->map(function ($u) use ($isAr) {
                $p = $u->teamProfile;
                return [
                    'id' => $u->id,
                    'name' => $u->name,
                    'email' => $u->email,
                    'avatar' => $u->avatar,
                    'job_title' => $p ? ($isAr ? $p->job_title_ar : $p->job_title_en) : null,
                    'department' => $p?->department?->value,
                ];
            }),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
