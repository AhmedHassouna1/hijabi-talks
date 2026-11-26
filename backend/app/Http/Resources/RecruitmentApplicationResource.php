<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RecruitmentApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'application_number' => $this->application_number,
            'recruitment_form_id' => $this->recruitment_form_id,
            'applicant_name' => $this->applicant_name,
            'applicant_email' => $this->applicant_email,
            'applicant_phone' => $this->applicant_phone,
            'answers' => $this->answers ?? [],
            'attachments' => $this->attachments ?? [],
            'status' => $this->status?->value ?? $this->status,
            'status_label_ar' => $this->status?->label('ar'),
            'status_label_en' => $this->status?->label('en'),
            'status_color' => $this->status?->color(),
            'admin_notes' => $this->admin_notes,
            'reviewed_by' => $this->whenLoaded('reviewedBy', fn () => [
                'id' => $this->reviewedBy->id,
                'name' => $this->reviewedBy->name,
            ]),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            'promoted_user_id' => $this->promoted_user_id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
