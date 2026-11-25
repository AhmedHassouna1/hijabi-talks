<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EventTeamAssignmentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = $request->header('X-Locale', app()->getLocale());
        $isAr = str_starts_with($locale, 'ar');
        $user = $this->user;
        $profile = $user?->teamProfile;

        return [
            'id' => $this->id,
            'event_id' => $this->event_id,
            'user_id' => $this->user_id,
            'role_in_event' => $this->role_in_event,
            'notes' => $this->notes,
            'assigned_at' => $this->assigned_at?->toISOString(),
            'member' => $user ? [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'status' => $user->status->value,
                'department' => $profile?->department?->value,
                'department_label' => $profile ? ($isAr ? $profile->department->labelAr() : $profile->department->labelEn()) : null,
                'job_title' => $profile ? ($isAr ? $profile->job_title_ar : $profile->job_title_en) : null,
                'is_lead' => $profile?->is_lead ?? false,
            ] : null,
        ];
    }
}
