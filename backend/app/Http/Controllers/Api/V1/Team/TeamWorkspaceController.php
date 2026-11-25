<?php

namespace App\Http\Controllers\Api\V1\Team;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Resources\EventResource;
use App\Http\Resources\TeamMemberResource;
use App\Services\TeamManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TeamWorkspaceController extends BaseApiController
{
    public function __construct(
        protected TeamManagementService $teamService
    ) {}

    /**
     * Get the authenticated team member's operational profile.
     */
    public function myProfile(Request $request): JsonResponse
    {
        $user = $request->user()->load(['teamProfile', 'assignedEvents']);

        return $this->successResponse(
            new TeamMemberResource($user),
            'Team member workspace profile retrieved successfully'
        );
    }

    /**
     * Get events assigned to the authenticated team member.
     */
    public function myEvents(Request $request): JsonResponse
    {
        $user = $request->user();
        $events = $this->teamService->getMemberEvents($user);

        return $this->successResponse(
            EventResource::collection($events),
            'Assigned events retrieved successfully'
        );
    }
}
