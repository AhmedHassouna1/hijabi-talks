<?php

namespace App\Services;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Task;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class TaskService
{
    /**
     * List tasks with comprehensive filtering and eager loading.
     */
    public function listTasks(array $filters = [], int $perPage = 50): LengthAwarePaginator
    {
        $query = Task::with(['event', 'creator', 'assignees.teamProfile']);

        // Filter by specific event
        if (isset($filters['event_id']) && $filters['event_id'] !== '' && $filters['event_id'] !== 'all') {
            $query->where('event_id', (int) $filters['event_id']);
        }

        // Filter by task status
        if (! empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('status', $filters['status']);
        }

        // Filter by task priority
        if (! empty($filters['priority']) && $filters['priority'] !== 'all') {
            $query->where('priority', $filters['priority']);
        }

        // Filter by assigned user
        if (! empty($filters['assignee_id'])) {
            $userId = (int) $filters['assignee_id'];
            $query->whereHas('assignees', function ($q) use ($userId) {
                $q->where('users.id', $userId);
            });
        }

        // Search in title or description
        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter overdue tasks
        if (! empty($filters['overdue'])) {
            $query->overdue();
        }

        // Ordering: Urgent and high priority first, then due date
        return $query->orderByRaw("
            CASE priority
                WHEN 'urgent' THEN 1
                WHEN 'high' THEN 2
                WHEN 'medium' THEN 3
                WHEN 'low' THEN 4
                ELSE 5
            END ASC
        ")
        ->orderByRaw("due_date IS NULL, due_date ASC")
        ->latest('id')
        ->paginate($perPage);
    }

    /**
     * Create a new task and associate assignees.
     */
    public function createTask(array $data, ?User $creator, array $assigneeIds = []): Task
    {
        return DB::transaction(function () use ($data, $creator, $assigneeIds) {
            $status = isset($data['status'])
                ? ($data['status'] instanceof TaskStatus ? $data['status'] : TaskStatus::from($data['status']))
                : TaskStatus::Todo;

            $priority = isset($data['priority'])
                ? ($data['priority'] instanceof TaskPriority ? $data['priority'] : TaskPriority::from($data['priority']))
                : TaskPriority::Medium;

            $completedAt = $status === TaskStatus::Completed ? now() : null;

            $task = Task::create([
                'event_id' => ! empty($data['event_id']) ? (int) $data['event_id'] : null,
                'title' => trim($data['title']),
                'description' => $data['description'] ?? null,
                'priority' => $priority,
                'status' => $status,
                'due_date' => ! empty($data['due_date']) ? $data['due_date'] : null,
                'completed_at' => $completedAt,
                'created_by' => $creator?->id,
            ]);

            if (! empty($assigneeIds)) {
                $attachData = [];
                foreach (array_unique($assigneeIds) as $uid) {
                    $attachData[$uid] = [
                        'assigned_at' => now(),
                    ];
                }
                $task->assignees()->attach($attachData);
            }

            return $task->fresh(['event', 'creator', 'assignees.teamProfile']);
        });
    }

    /**
     * Update an existing task and sync assignees.
     */
    public function updateTask(Task $task, array $data, ?array $assigneeIds = null): Task
    {
        return DB::transaction(function () use ($task, $data, $assigneeIds) {
            $oldStatus = $task->status;

            if (isset($data['status'])) {
                $newStatus = $data['status'] instanceof TaskStatus ? $data['status'] : TaskStatus::from($data['status']);
                if ($newStatus === TaskStatus::Completed && $oldStatus !== TaskStatus::Completed) {
                    $data['completed_at'] = now();
                } elseif ($newStatus !== TaskStatus::Completed && $oldStatus === TaskStatus::Completed) {
                    $data['completed_at'] = null;
                }
            }

            if (array_key_exists('event_id', $data)) {
                $data['event_id'] = ! empty($data['event_id']) ? (int) $data['event_id'] : null;
            }

            $task->update($data);

            if ($assigneeIds !== null) {
                $syncData = [];
                foreach (array_unique($assigneeIds) as $uid) {
                    $syncData[$uid] = [
                        'assigned_at' => now(),
                    ];
                }
                $task->assignees()->sync($syncData);
            }

            return $task->fresh(['event', 'creator', 'assignees.teamProfile']);
        });
    }

    /**
     * Quick status update for Kanban or quick action.
     */
    public function updateStatus(Task $task, TaskStatus|string $status): Task
    {
        $newStatus = $status instanceof TaskStatus ? $status : TaskStatus::from($status);
        $oldStatus = $task->status;

        $completedAt = $task->completed_at;
        if ($newStatus === TaskStatus::Completed && $oldStatus !== TaskStatus::Completed) {
            $completedAt = now();
        } elseif ($newStatus !== TaskStatus::Completed && $oldStatus === TaskStatus::Completed) {
            $completedAt = null;
        }

        $task->update([
            'status' => $newStatus,
            'completed_at' => $completedAt,
        ]);

        return $task->fresh(['event', 'creator', 'assignees.teamProfile']);
    }

    /**
     * Delete a task.
     */
    public function deleteTask(Task $task): bool
    {
        return (bool) $task->delete();
    }

    /**
     * Get tasks assigned to a specific team member.
     */
    public function getMyTasks(User $user, array $filters = []): Collection
    {
        $query = $user->assignedTasks()
            ->with(['event', 'assignees.teamProfile', 'creator']);

        if (! empty($filters['event_id']) && $filters['event_id'] !== 'all') {
            $query->where('tasks.event_id', (int) $filters['event_id']);
        }

        if (! empty($filters['status']) && $filters['status'] !== 'all') {
            $query->where('tasks.status', $filters['status']);
        }

        return $query->orderByRaw("tasks.status = 'completed' ASC")
            ->orderByRaw("due_date IS NULL, due_date ASC")
            ->get();
    }

    /**
     * Calculate live Task KPIs.
     */
    public function getTaskStats(?int $eventId = null): array
    {
        $baseQuery = Task::query();
        if ($eventId) {
            $baseQuery->where('event_id', $eventId);
        }

        $total = (clone $baseQuery)->count();
        $todo = (clone $baseQuery)->where('status', TaskStatus::Todo->value)->count();
        $inProgress = (clone $baseQuery)->where('status', TaskStatus::InProgress->value)->count();
        $inReview = (clone $baseQuery)->where('status', TaskStatus::InReview->value)->count();
        $completed = (clone $baseQuery)->where('status', TaskStatus::Completed->value)->count();
        $cancelled = (clone $baseQuery)->where('status', TaskStatus::Cancelled->value)->count();

        $overdue = (clone $baseQuery)->overdue()->count();
        $completionRate = $total > 0 ? round(($completed / $total) * 100, 1) : 0.0;

        return [
            'total' => $total,
            'todo' => $todo,
            'in_progress' => $inProgress,
            'in_review' => $inReview,
            'completed' => $completed,
            'cancelled' => $cancelled,
            'overdue' => $overdue,
            'completion_rate' => $completionRate,
        ];
    }
}
