<?php

namespace App\Services;

use App\Enums\TeamDepartment;
use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\Event;
use App\Models\EventTeamMember;
use App\Models\TeamProfile;
use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use InvalidArgumentException;

class TeamManagementService
{
    /**
     * Get paginated team members with filters.
     */
    public function listTeamMembers(array $filters = [], int $perPage = 15): LengthAwarePaginator
    {
        $query = User::with(['teamProfile', 'assignedEvents'])
            ->whereIn('role', [UserRole::TeamMember, UserRole::Admin]);

        // Search by name, email, or phone
        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Filter by operational department
        if (! empty($filters['department'])) {
            $department = $filters['department'];
            $query->whereHas('teamProfile', function ($q) use ($department) {
                $q->where('department', $department);
            });
        }

        // Filter by active status
        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        // Filter by leadership role
        if (isset($filters['is_lead'])) {
            $isLead = filter_var($filters['is_lead'], FILTER_VALIDATE_BOOLEAN);
            $query->whereHas('teamProfile', function ($q) use ($isLead) {
                $q->where('is_lead', $isLead);
            });
        }

        // Filter by assigned event
        if (! empty($filters['event_id'])) {
            $eventId = (int) $filters['event_id'];
            $query->whereHas('assignedEvents', function ($q) use ($eventId) {
                $q->where('events.id', $eventId);
            });
        }

        return $query->latest('id')->paginate($perPage);
    }

    /**
     * Create a new team member and initialize profile and assignments.
     */
    public function createMember(array $userData, array $profileData, array $eventAssignments = [], ?User $creator = null): User
    {
        return DB::transaction(function () use ($userData, $profileData, $eventAssignments, $creator) {
            $password = ! empty($userData['password'])
                ? Hash::make($userData['password'])
                : Hash::make(Str::random(12));

            $user = User::create([
                'name' => $userData['name'],
                'email' => strtolower(trim($userData['email'])),
                'password' => $password,
                'phone' => $userData['phone'] ?? null,
                'role' => $userData['role'] ?? UserRole::TeamMember,
                'status' => $userData['status'] ?? UserStatus::Active,
                'avatar' => $userData['avatar'] ?? null,
            ]);

            // Create team profile
            $user->teamProfile()->create([
                'job_title_ar' => $profileData['job_title_ar'] ?? 'عضو فريق العمل',
                'job_title_en' => $profileData['job_title_en'] ?? 'Team Member',
                'department' => $profileData['department'] ?? TeamDepartment::Operations,
                'bio_ar' => $profileData['bio_ar'] ?? null,
                'bio_en' => $profileData['bio_en'] ?? null,
                'emergency_contact' => $profileData['emergency_contact'] ?? null,
                'is_lead' => $profileData['is_lead'] ?? false,
            ]);

            // Process optional initial event assignments
            foreach ($eventAssignments as $assignment) {
                if (! empty($assignment['event_id'])) {
                    EventTeamMember::updateOrCreate(
                        [
                            'event_id' => $assignment['event_id'],
                            'user_id' => $user->id,
                        ],
                        [
                            'role_in_event' => $assignment['role_in_event'] ?? 'Member',
                            'notes' => $assignment['notes'] ?? null,
                            'assigned_by' => $creator?->id,
                            'assigned_at' => now(),
                        ]
                    );
                }
            }

            return $user->fresh(['teamProfile', 'assignedEvents']);
        });
    }

    /**
     * Update an existing team member and profile.
     */
    public function updateMember(User $user, array $userData, array $profileData): User
    {
        return DB::transaction(function () use ($user, $userData, $profileData) {
            $userUpdates = [
                'name' => $userData['name'] ?? $user->name,
                'email' => ! empty($userData['email']) ? strtolower(trim($userData['email'])) : $user->email,
                'phone' => array_key_exists('phone', $userData) ? $userData['phone'] : $user->phone,
                'status' => $userData['status'] ?? $user->status,
            ];

            if (! empty($userData['password'])) {
                $userUpdates['password'] = Hash::make($userData['password']);
            }

            if (! empty($userData['role'])) {
                $userUpdates['role'] = $userData['role'];
            }

            $user->update($userUpdates);

            // Update or create team profile
            if ($user->teamProfile) {
                $user->teamProfile->update([
                    'job_title_ar' => $profileData['job_title_ar'] ?? $user->teamProfile->job_title_ar,
                    'job_title_en' => $profileData['job_title_en'] ?? $user->teamProfile->job_title_en,
                    'department' => $profileData['department'] ?? $user->teamProfile->department,
                    'bio_ar' => array_key_exists('bio_ar', $profileData) ? $profileData['bio_ar'] : $user->teamProfile->bio_ar,
                    'bio_en' => array_key_exists('bio_en', $profileData) ? $profileData['bio_en'] : $user->teamProfile->bio_en,
                    'emergency_contact' => array_key_exists('emergency_contact', $profileData) ? $profileData['emergency_contact'] : $user->teamProfile->emergency_contact,
                    'is_lead' => array_key_exists('is_lead', $profileData) ? (bool) $profileData['is_lead'] : $user->teamProfile->is_lead,
                ]);
            } else {
                $user->teamProfile()->create([
                    'job_title_ar' => $profileData['job_title_ar'] ?? 'عضو فريق العمل',
                    'job_title_en' => $profileData['job_title_en'] ?? 'Team Member',
                    'department' => $profileData['department'] ?? TeamDepartment::Operations,
                    'bio_ar' => $profileData['bio_ar'] ?? null,
                    'bio_en' => $profileData['bio_en'] ?? null,
                    'emergency_contact' => $profileData['emergency_contact'] ?? null,
                    'is_lead' => $profileData['is_lead'] ?? false,
                ]);
            }

            return $user->fresh(['teamProfile', 'assignedEvents']);
        });
    }

    /**
     * Assign team member to an event with specific role title.
     */
    public function assignMemberToEvent(
        User $user,
        Event $event,
        string $roleInEvent = 'Member',
        ?string $notes = null,
        ?User $assignedBy = null
    ): EventTeamMember {
        if (! in_array($user->role, [UserRole::TeamMember, UserRole::Admin])) {
            throw new InvalidArgumentException('Only team members or administrators can be assigned to events.');
        }

        return EventTeamMember::updateOrCreate(
            [
                'event_id' => $event->id,
                'user_id' => $user->id,
            ],
            [
                'role_in_event' => trim($roleInEvent),
                'notes' => $notes,
                'assigned_by' => $assignedBy?->id,
                'assigned_at' => now(),
            ]
        );
    }

    /**
     * Remove team member from an event.
     */
    public function unassignMemberFromEvent(User $user, Event $event): bool
    {
        return (bool) $user->assignedEvents()->detach($event->id);
    }

    /**
     * Get team members assigned to a specific event.
     */
    public function getEventTeam(Event $event): Collection
    {
        return EventTeamMember::with(['user.teamProfile'])
            ->where('event_id', $event->id)
            ->get();
    }

    /**
     * Get events assigned to a specific team member.
     */
    public function getMemberEvents(User $user): Collection
    {
        return $user->assignedEvents()
            ->with(['ticketTiers'])
            ->latest('start_date')
            ->get();
    }

    /**
     * Calculate global team management KPIs and distribution.
     */
    public function getTeamStats(): array
    {
        $totalMembers = User::whereIn('role', [UserRole::TeamMember, UserRole::Admin])->count();
        $activeMembers = User::whereIn('role', [UserRole::TeamMember, UserRole::Admin])
            ->where('status', UserStatus::Active)
            ->count();
        $leadsCount = TeamProfile::where('is_lead', true)->count();
        $totalAssignments = EventTeamMember::count();

        $departmentsCount = [];
        foreach (TeamDepartment::cases() as $dept) {
            $departmentsCount[$dept->value] = TeamProfile::where('department', $dept->value)->count();
        }

        return [
            'total_members' => $totalMembers,
            'active_members' => $activeMembers,
            'suspended_members' => max(0, $totalMembers - $activeMembers),
            'leads_count' => $leadsCount,
            'total_event_assignments' => $totalAssignments,
            'departments' => $departmentsCount,
        ];
    }
}
