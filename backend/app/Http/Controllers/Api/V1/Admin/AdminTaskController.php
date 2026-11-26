<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Admin\Tasks\StoreTaskRequest;
use App\Http\Requests\Admin\Tasks\UpdateTaskRequest;
use App\Http\Requests\Admin\Tasks\UpdateTaskStatusRequest;
use App\Http\Resources\TaskResource;
use App\Models\Event;
use App\Models\Task;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminTaskController extends BaseApiController
{
    public function __construct(
        protected TaskService $taskService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['event_id', 'status', 'priority', 'assignee_id', 'search', 'overdue']);
        $perPage = min(100, max(5, (int) $request->input('per_page', 50)));

        $paginator = $this->taskService->listTasks($filters, $perPage);
        $eventId = ! empty($filters['event_id']) && $filters['event_id'] !== 'all' ? (int) $filters['event_id'] : null;

        return $this->successResponse([
            'tasks' => TaskResource::collection($paginator->items()),
            'pagination' => [
                'total' => $paginator->total(),
                'per_page' => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
            ],
            'stats' => $this->taskService->getTaskStats($eventId),
        ], 'Tasks retrieved successfully');
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $assigneeIds = $validated['assignee_ids'] ?? [];
        unset($validated['assignee_ids']);

        $task = $this->taskService->createTask($validated, $request->user(), $assigneeIds);

        return $this->successResponse(
            new TaskResource($task),
            'Task created successfully',
            201
        );
    }

    public function show(Task $task): JsonResponse
    {
        $task->load(['event', 'creator', 'assignees.teamProfile']);

        return $this->successResponse(
            new TaskResource($task),
            'Task details retrieved successfully'
        );
    }

    public function update(UpdateTaskRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();
        $assigneeIds = array_key_exists('assignee_ids', $validated) ? $validated['assignee_ids'] : null;
        unset($validated['assignee_ids']);

        $updatedTask = $this->taskService->updateTask($task, $validated, $assigneeIds);

        return $this->successResponse(
            new TaskResource($updatedTask),
            'Task updated successfully'
        );
    }

    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): JsonResponse
    {
        $validated = $request->validated();
        $updatedTask = $this->taskService->updateStatus($task, $validated['status']);

        return $this->successResponse(
            new TaskResource($updatedTask),
            'Task status updated successfully'
        );
    }

    public function destroy(Task $task): JsonResponse
    {
        $this->taskService->deleteTask($task);

        return $this->successResponse(null, 'Task deleted successfully');
    }

    public function eventTasks(Event $event): JsonResponse
    {
        $tasks = $this->taskService->listTasks(['event_id' => $event->id], 100);

        return $this->successResponse([
            'tasks' => TaskResource::collection($tasks->items()),
            'stats' => $this->taskService->getTaskStats($event->id),
        ], 'Event tasks retrieved successfully');
    }

    public function stats(Request $request): JsonResponse
    {
        $eventId = $request->input('event_id') ? (int) $request->input('event_id') : null;
        $stats = $this->taskService->getTaskStats($eventId);

        return $this->successResponse($stats, 'Task statistics retrieved successfully');
    }
}
