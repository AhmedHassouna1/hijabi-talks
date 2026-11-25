<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Admin\Team\AssignEventRequest;
use App\Http\Requests\Admin\Team\StoreTeamMemberRequest;
use App\Http\Requests\Admin\Team\UpdateTeamMemberRequest;
use App\Http\Resources\EventTeamAssignmentResource;
use App\Http\Resources\TeamMemberResource;
use App\Models\Event;
use App\Models\User;
use App\Services\TeamManagementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminTeamController extends BaseApiController
{
    public function __construct(
        protected TeamManagementService $teamService
    ) {}

    /**
     * List all team members with search and department filtering.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->only(['search', 'department', 'status', 'is_lead', 'event_id']);
        $perPage = min(100, max(5, (int) $request->input('per_page', 15)));

        $paginator = $this->teamService->listTeamMembers($filters, $perPage);

        return $this->successResponse([
            'members' => TeamMemberResource::collection($paginator->items()),
            'pagination' => [
                'total' => $paginator->total(),
                'per_page' => $paginator->perPage(),
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
            ],
            'stats' => $this->teamService->getTeamStats(),
        ], 'Team members retrieved successfully');
    }

    /**
     * Store and onboard a new team member.
     */
    public function store(StoreTeamMemberRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $userData = [
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'password' => $validated['password'] ?? null,
            'role' => $validated['role'] ?? null,
            'status' => $validated['status'] ?? null,
        ];

        $profileData = [
            'job_title_ar' => $validated['job_title_ar'],
            'job_title_en' => $validated['job_title_en'],
            'department' => $validated['department'],
            'bio_ar' => $validated['bio_ar'] ?? null,
            'bio_en' => $validated['bio_en'] ?? null,
            'emergency_contact' => $validated['emergency_contact'] ?? null,
            'is_lead' => $validated['is_lead'] ?? false,
        ];

        $assignments = $validated['assignments'] ?? [];

        $member = $this->teamService->createMember($userData, $profileData, $assignments, $request->user());

        return $this->successResponse(
            new TeamMemberResource($member),
            'Team member created successfully',
            201
        );
    }

    /**
     * Show a team member's full profile and event assignments.
     */
    public function show(User $user): JsonResponse
    {
        $user->load(['teamProfile', 'assignedEvents']);

        return $this->successResponse(
            new TeamMemberResource($user),
            'Team member details retrieved successfully'
        );
    }

    /**
     * Update an existing team member and profile.
     */
    public function update(UpdateTeamMemberRequest $request, User $user): JsonResponse
    {
        $validated = $request->validated();

        $userData = array_intersect_key($validated, array_flip(['name', 'email', 'phone', 'password', 'role', 'status']));
        $profileData = array_intersect_key($validated, array_flip(['job_title_ar', 'job_title_en', 'department', 'bio_ar', 'bio_en', 'emergency_contact', 'is_lead']));

        $updatedMember = $this->teamService->updateMember($user, $userData, $profileData);

        return $this->successResponse(
            new TeamMemberResource($updatedMember),
            'Team member updated successfully'
        );
    }

    /**
     * Delete or de-register a team member.
     */
    public function destroy(User $user): JsonResponse
    {
        // Don't delete the authenticated admin user
        if ($user->id === auth()->id()) {
            return $this->errorResponse('Cannot delete your own administrator account', 422);
        }

        $user->delete();

        return $this->successResponse(null, 'Team member removed successfully');
    }

    /**
     * Assign team member to an event.
     */
    public function assignEvent(AssignEventRequest $request, User $user): JsonResponse
    {
        $validated = $request->validated();
        $event = Event::findOrFail($validated['event_id']);

        $assignment = $this->teamService->assignMemberToEvent(
            user: $user,
            event: $event,
            roleInEvent: $validated['role_in_event'],
            notes: $validated['notes'] ?? null,
            assignedBy: $request->user()
        );

        return $this->successResponse(
            new EventTeamAssignmentResource($assignment->fresh(['user.teamProfile', 'event'])),
            'Team member assigned to event successfully'
        );
    }

    /**
     * Unassign team member from an event.
     */
    public function unassignEvent(User $user, Event $event): JsonResponse
    {
        $this->teamService->unassignMemberFromEvent($user, $event);

        return $this->successResponse(null, 'Team member unassigned from event successfully');
    }

    /**
     * Get team members assigned to a specific event.
     */
    public function eventTeam(Event $event): JsonResponse
    {
        $team = $this->teamService->getEventTeam($event);

        return $this->successResponse(
            EventTeamAssignmentResource::collection($team),
            'Event team assignments retrieved successfully'
        );
    }

    /**
     * Get aggregate team KPIs.
     */
    public function stats(): JsonResponse
    {
        $stats = $this->teamService->getTeamStats();

        return $this->successResponse($stats, 'Team statistics retrieved successfully');
    }
}
