<?php

namespace App\Models;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'title',
        'description',
        'priority',
        'status',
        'due_date',
        'completed_at',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'priority' => TaskPriority::class,
            'status' => TaskStatus::class,
            'due_date' => 'datetime',
            'completed_at' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'task_assignees')
            ->withPivot(['assigned_at', 'notes'])
            ->withTimestamps();
    }

    public function taskAssignees(): HasMany
    {
        return $this->hasMany(TaskAssignee::class);
    }

    /**
     * Check if task is overdue.
     */
    public function isOverdue(): bool
    {
        if ($this->status === TaskStatus::Completed || $this->status === TaskStatus::Cancelled) {
            return false;
        }

        return $this->due_date !== null && $this->due_date->isPast();
    }

    /**
     * Scope for filtering by event.
     */
    public function scopeForEvent(Builder $query, int $eventId): Builder
    {
        return $query->where('event_id', $eventId);
    }

    /**
     * Scope for filtering by status.
     */
    public function scopeStatus(Builder $query, string|TaskStatus $status): Builder
    {
        $val = $status instanceof TaskStatus ? $status->value : $status;
        return $query->where('status', $val);
    }

    /**
     * Scope for overdue tasks.
     */
    public function scopeOverdue(Builder $query): Builder
    {
        return $query->whereNotIn('status', [TaskStatus::Completed->value, TaskStatus::Cancelled->value])
            ->whereNotNull('due_date')
            ->where('due_date', '<', now());
    }
}
