<?php

namespace App\Http\Controllers\Api\V1\Team;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Admin\Tasks\UpdateTaskStatusRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use App\Services\TaskService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeamTaskController extends BaseApiController
{
    public function __construct(
        protected TaskService $taskService
    ) {}

    /**
     * List tasks assigned to the authenticated team member.
     */
    public function myTasks(Request $request): JsonResponse
    {
        $user = $request->user();
        $filters = $request->only(['event_id', 'status']);

        $tasks = $this->taskService->getMyTasks($user, $filters);

        return $this->successResponse(
            TaskResource::collection($tasks),
            'Assigned tasks retrieved successfully'
        );
    }

    /**
     * Update the status of an assigned task.
     */
    public function updateStatus(UpdateTaskStatusRequest $request, Task $task): JsonResponse
    {
        $user = $request->user();

        // Team members can only update tasks assigned to them, unless admin
        if (! $user->isAdmin() && ! $task->assignees()->where('users.id', $user->id)->exists()) {
            return $this->errorResponse('Unauthorized to update this task', 403);
        }

        $validated = $request->validated();
        $updatedTask = $this->taskService->updateStatus($task, $validated['status'], $user);

        return $this->successResponse(
            new TaskResource($updatedTask),
            'Task status updated successfully'
        );
    }
}
