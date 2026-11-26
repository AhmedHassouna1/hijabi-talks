<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Mail\ApplicationReceivedMail;
use App\Models\RecruitmentApplication;
use App\Models\RecruitmentForm;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use InvalidArgumentException;

class RecruitmentService
{
    public function __construct(protected TeamManagementService $teamManagementService)
    {
    }

    public function getActiveForm(): RecruitmentForm
    {
        $form = RecruitmentForm::first();

        if (! $form) {
            $form = RecruitmentForm::create([
                'title_ar' => 'انضم إلى فريق Hijabi Talks',
                'title_en' => 'Join the Hijabi Talks Team',
                'description_ar' => 'نرحب بالكفاءات والمتطوعات الشغوفات بصناعة الأثر المجتمعي.',
                'description_en' => 'We welcome passionate volunteers and professionals eager to create community impact.',
                'closed_message_ar' => 'نعتذر، باب التقديم مغلق حالياً. ترقبوا الدورة القادمة قريباً.',
                'closed_message_en' => 'Applications are currently closed. Please stay tuned for our next cycle.',
                'is_open' => true,
                'fields' => [],
            ]);
        }

        return $form;
    }

    public function updateForm(array $data, User $admin): RecruitmentForm
    {
        $form = $this->getActiveForm();

        $usedKeys = [];
        $fields = collect($data['fields'] ?? [])
            ->values()
            ->map(function (array $field, int $index) use (&$usedKeys) {
                $rawKey = trim((string) ($field['key'] ?? ''));
                $baseKey = $rawKey !== '' ? Str::slug($rawKey, '_') : Str::slug((string) ($field['label_en'] ?? ''), '_');
                if ($baseKey === '') {
                    $baseKey = 'question_' . ($index + 1);
                }

                $uniqueKey = $baseKey;
                $suffix = 2;
                while (in_array($uniqueKey, $usedKeys, true)) {
                    $uniqueKey = $baseKey . '_' . $suffix;
                    $suffix++;
                }
                $usedKeys[] = $uniqueKey;

                return [
                    'id' => $field['id'] ?? 'field_' . Str::random(8),
                    'key' => $uniqueKey,
                    'type' => $field['type'],
                    'label_ar' => trim($field['label_ar']),
                    'label_en' => trim($field['label_en']),
                    'placeholder_ar' => trim((string) ($field['placeholder_ar'] ?? '')),
                    'placeholder_en' => trim((string) ($field['placeholder_en'] ?? '')),
                    'required' => (bool) ($field['required'] ?? false),
                    'options' => array_values($field['options'] ?? []),
                    'order' => $field['order'] ?? ($index + 1),
                ];
            })
            ->sortBy('order')
            ->values()
            ->all();

        $form->update([
            'title_ar' => $data['title_ar'],
            'title_en' => $data['title_en'],
            'description_ar' => $data['description_ar'] ?? null,
            'description_en' => $data['description_en'] ?? null,
            'closed_message_ar' => $data['closed_message_ar'] ?? null,
            'closed_message_en' => $data['closed_message_en'] ?? null,
            'is_open' => (bool) ($data['is_open'] ?? $form->is_open),
            'fields' => $fields,
            'updated_by' => $admin->id,
        ]);

        return $form->fresh();
    }

    public function toggleOpenStatus(bool $isOpen, User $admin): RecruitmentForm
    {
        $form = $this->getActiveForm();
        $form->update([
            'is_open' => $isOpen,
            'updated_by' => $admin->id,
        ]);

        return $form->fresh();
    }

    public function submitApplication(array $data, array $uploadedFiles = []): RecruitmentApplication
    {
        $form = $this->getActiveForm();

        if (! $form->is_open) {
            throw new InvalidArgumentException('Recruitment is currently closed.');
        }

        $answersInput = is_array($data['answers'] ?? null) ? $data['answers'] : [];
        $fields = $form->fields ?? [];

        $rules = [];
        $validationPayload = [];

        foreach ($fields as $field) {
            $key = $field['key'];
            $isRequired = (bool) ($field['required'] ?? false);
            $type = $field['type'] ?? 'text';

            if ($type === 'file') {
                $file = $uploadedFiles[$key] ?? null;
                $validationPayload[$key] = $file;
                $rules[$key] = array_filter([
                    $isRequired ? 'required' : 'nullable',
                    'file',
                    'mimes:pdf,doc,docx,jpg,jpeg,png',
                    'max:5120',
                ]);
            } else {
                $validationPayload[$key] = $answersInput[$key] ?? null;
                $fieldRules = [$isRequired ? 'required' : 'nullable'];

                if ($type === 'email') {
                    $fieldRules[] = 'email:rfc';
                } elseif ($type === 'checkbox') {
                    $fieldRules[] = 'boolean';
                } elseif (in_array($type, ['select', 'radio'], true) && ! empty($field['options'])) {
                    $allowed = collect($field['options'])->pluck('value')->filter()->implode(',');
                    if ($allowed !== '') {
                        $fieldRules[] = "in:{$allowed}";
                    }
                } else {
                    $fieldRules[] = 'string';
                    $fieldRules[] = 'max:2000';
                }

                $rules[$key] = $fieldRules;
            }
        }

        if (! empty($rules)) {
            $validator = Validator::make($validationPayload, $rules);
            if ($validator->fails()) {
                throw new ValidationException($validator);
            }
        }

        $application = DB::transaction(function () use ($form, $data, $fields, $answersInput, $uploadedFiles) {
            $cleanAnswers = [];
            $attachments = [];

            foreach ($fields as $field) {
                $key = $field['key'];
                if (($field['type'] ?? 'text') === 'file') {
                    $file = $uploadedFiles[$key] ?? null;
                    if ($file instanceof UploadedFile) {
                        $safeName = Str::uuid() . '.' . $file->getClientOriginalExtension();
                        $path = $file->storeAs('recruitment', $safeName, 'public');
                        $attachments[$key] = [
                            'original_name' => $file->getClientOriginalName(),
                            'path' => $path,
                            'url' => Storage::disk('public')->url($path),
                            'mime' => $file->getMimeType(),
                            'size' => $file->getSize(),
                        ];
                    }
                } else {
                    if (array_key_exists($key, $answersInput)) {
                        $cleanAnswers[$key] = $answersInput[$key];
                    }
                }
            }

            return RecruitmentApplication::create([
                'application_number' => $this->generateApplicationNumber(),
                'recruitment_form_id' => $form->id,
                'applicant_name' => trim((string) $data['applicant_name']),
                'applicant_email' => strtolower(trim((string) $data['applicant_email'])),
                'applicant_phone' => ! empty($data['applicant_phone']) ? trim((string) $data['applicant_phone']) : null,
                'answers' => $cleanAnswers,
                'attachments' => ! empty($attachments) ? $attachments : null,
                'status' => ApplicationStatus::PENDING,
            ]);
        });

        try {
            Mail::to($application->applicant_email)->queue(new ApplicationReceivedMail($application));
        } catch (\Throwable $e) {
            Log::error('Failed to queue recruitment confirmation email', [
                'application_id' => $application->id,
                'error' => $e->getMessage(),
            ]);
        }

        return $application;
    }

    public function updateApplicationStatus(
        RecruitmentApplication $application,
        ApplicationStatus $status,
        ?string $notes,
        User $admin
    ): RecruitmentApplication {
        if ($application->status === ApplicationStatus::PROMOTED) {
            throw new InvalidArgumentException('Promoted applications cannot change status.');
        }

        $application->update([
            'status' => $status,
            'admin_notes' => $notes,
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        return $application->fresh(['reviewedBy', 'promotedUser']);
    }

    public function promoteToTeamMember(
        RecruitmentApplication $application,
        array $promotionData,
        User $admin
    ): RecruitmentApplication {
        if ($application->status === ApplicationStatus::PROMOTED || $application->promoted_user_id !== null) {
            throw new InvalidArgumentException('This applicant has already been promoted.');
        }

        if ($application->status === ApplicationStatus::REJECTED) {
            throw new InvalidArgumentException('Rejected applicants cannot be promoted.');
        }

        if (User::where('email', $application->applicant_email)->exists()) {
            throw new InvalidArgumentException('A user with this applicant email already exists.');
        }

        return DB::transaction(function () use ($application, $promotionData, $admin) {
            $user = $this->teamManagementService->createMember(
                userData: [
                    'name' => $application->applicant_name,
                    'email' => $application->applicant_email,
                    'phone' => $application->applicant_phone,
                    'role' => UserRole::TeamMember,
                    'status' => UserStatus::Active,
                ],
                profileData: [
                    'job_title_ar' => $promotionData['job_title_ar'] ?? 'عضو فريق العمل',
                    'job_title_en' => $promotionData['job_title_en'] ?? 'Team Member',
                    'department' => $promotionData['department'] ?? TeamDepartment::Operations->value,
                    'is_lead' => (bool) ($promotionData['is_lead'] ?? false),
                ],
                eventAssignments: [],
                creator: $admin
            );

            $application->update([
                'status' => ApplicationStatus::PROMOTED,
                'promoted_user_id' => $user->id,
                'reviewed_by' => $admin->id,
                'reviewed_at' => $application->reviewed_at ?? now(),
            ]);

            return $application->fresh(['reviewedBy', 'promotedUser']);
        });
    }

    public function getAdminStats(): array
    {
        return [
            'total' => RecruitmentApplication::count(),
            'pending' => RecruitmentApplication::where('status', ApplicationStatus::PENDING->value)->count(),
            'under_review' => RecruitmentApplication::where('status', ApplicationStatus::UNDER_REVIEW->value)->count(),
            'accepted' => RecruitmentApplication::where('status', ApplicationStatus::ACCEPTED->value)->count(),
            'rejected' => RecruitmentApplication::where('status', ApplicationStatus::REJECTED->value)->count(),
            'promoted' => RecruitmentApplication::where('status', ApplicationStatus::PROMOTED->value)->count(),
        ];
    }

    protected function generateApplicationNumber(): string
    {
        do {
            $code = 'APP-' . now()->format('Y') . '-' . strtoupper(Str::random(6));
        } while (RecruitmentApplication::where('application_number', $code)->exists());

        return $code;
    }
}
