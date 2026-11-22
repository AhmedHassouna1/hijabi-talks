<?php

use App\Http\Controllers\Api\V1\HealthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application.
| All routes are versioned and follow RESTful standards.
|
*/

Route::prefix('v1')->group(function () {
    // Health and system status check
    Route::get('/health', [HealthController::class, 'check']);

    // Authenticated user profile placeholder
    Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
        return $request->user();
    });
});

// Backward compatibility alias for testing
Route::get('/test', [HealthController::class, 'check']);
