<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDashboardController extends BaseApiController
{
    /**
     * Get admin-only metrics (Admin role required).
     */
    public function stats(Request $request): JsonResponse
    {
        return $this->successResponse([
            'total_users' => User::count(),
            'admins_count' => User::where('role', 'admin')->count(),
            'team_count' => User::where('role', 'team_member')->count(),
            'visitors_count' => User::where('role', 'visitor')->count(),
            'server_time' => now()->toIso8601String(),
            'authorized_as' => $request->user()->role->value,
        ], 'Admin dashboard metrics retrieved successfully');
    }

    /**
     * Get team-level tasks preview (Admin & Team Member roles allowed).
     */
    public function teamPreview(Request $request): JsonResponse
    {
        return $this->successResponse([
            'authorized_role' => $request->user()->role->value,
            'message' => 'Team workspace access granted',
            'team_modules' => ['events_management', 'task_assignments', 'guest_checkin'],
        ], 'Team preview access granted');
    }
}
