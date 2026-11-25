<?php

namespace App\Models;

use App\Enums\TeamDepartment;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TeamProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'job_title_ar',
        'job_title_en',
        'department',
        'bio_ar',
        'bio_en',
        'emergency_contact',
        'is_lead',
    ];

    protected function casts(): array
    {
        return [
            'department' => TeamDepartment::class,
            'is_lead' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
