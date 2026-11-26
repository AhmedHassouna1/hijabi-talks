<?php

namespace App\Models;

use App\Enums\ApplicationStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecruitmentApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'application_number',
        'recruitment_form_id',
        'applicant_name',
        'applicant_email',
        'applicant_phone',
        'answers',
        'attachments',
        'status',
        'admin_notes',
        'reviewed_by',
        'reviewed_at',
        'promoted_user_id',
    ];

    protected $casts = [
        'answers' => 'array',
        'attachments' => 'array',
        'status' => ApplicationStatus::class,
        'reviewed_at' => 'datetime',
    ];

    public function form(): BelongsTo
    {
        return $this->belongsTo(RecruitmentForm::class, 'recruitment_form_id');
    }

    public function reviewedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function promotedUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'promoted_user_id');
    }
}
