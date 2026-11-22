<?php

use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\System\UiConfigController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Version 1 (RESTful Architecture)
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    // 1. System Health & UI Configuration Endpoints
    Route::get('/health', [HealthController::class, 'check']);
    Route::get('/system/ui-config', [UiConfigController::class, 'config']);

    // 2. Public Authentication Endpoints
    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
        Route::post('/forgot-password', [PasswordResetController::class, 'forgotPassword']);
        Route::post('/reset-password', [PasswordResetController::class, 'resetPassword']);

        // Authenticated Session Endpoints
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::post('/logout-all', [AuthController::class, 'logoutAll']);
        });
    });

    // 3. RBAC Protected Test Routes (Admin & Team)
    Route::middleware('auth:sanctum')->group(function () {
        // Admin-only metrics
        Route::middleware('role:admin')->get('/admin/dashboard-stats', [AdminDashboardController::class, 'stats']);

        // Team & Admin workspace preview
        Route::middleware('role:admin,team_member')->get('/team/tasks-preview', [AdminDashboardController::class, 'teamPreview']);
    });
});

// Backward compatibility alias for testing
Route::get('/test', [HealthController::class, 'check']);
