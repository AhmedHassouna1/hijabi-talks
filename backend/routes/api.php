<?php

use App\Http\Controllers\Api\V1\Admin\AdminBookingController;
use App\Http\Controllers\Api\V1\Admin\AdminCmsController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminEventController;
use App\Http\Controllers\Api\V1\Admin\AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\AdminTaskController;
use App\Http\Controllers\Api\V1\Admin\AdminTeamController;
use App\Http\Controllers\Api\V1\Admin\AdminTicketTierController;
use App\Http\Controllers\Api\V1\Auth\AuthController;
use App\Http\Controllers\Api\V1\Auth\PasswordResetController;
use App\Http\Controllers\Api\V1\Gate\CheckInController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\Public\BookingController;
use App\Http\Controllers\Api\V1\Public\CheckoutController;
use App\Http\Controllers\Api\V1\Public\CmsController;
use App\Http\Controllers\Api\V1\Public\EventController;
use App\Http\Controllers\Api\V1\Public\StripeWebhookController;
use App\Http\Controllers\Api\V1\System\UiConfigController;
use App\Http\Controllers\Api\V1\Team\TeamTaskController;
use App\Http\Controllers\Api\V1\Team\TeamWorkspaceController;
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

    // 2. Public CMS Endpoints
    Route::prefix('cms')->group(function () {
        Route::get('/home', [CmsController::class, 'home']);
        Route::get('/about', [CmsController::class, 'about']);
        Route::get('/contact-info', [CmsController::class, 'contactInfo']);
        Route::post('/contact', [CmsController::class, 'submitContact'])->middleware('throttle:contact');
    });

    // 3. Public Events Endpoints
    Route::prefix('events')->group(function () {
        Route::get('/', [EventController::class, 'index']);
        Route::get('/featured', [EventController::class, 'featured']);
        Route::get('/archive', [EventController::class, 'archive']);
        Route::get('/{slug}', [EventController::class, 'show']);
        Route::get('/{slug}/ticket-tiers', [BookingController::class, 'ticketTiers']);
    });

    // 4. Public Bookings Endpoints
    Route::prefix('bookings')->group(function () {
        Route::post('/', [BookingController::class, 'store']);
        Route::get('/{booking_number}', [BookingController::class, 'show']);
    });

    // 5. Checkout & Digital Tickets Endpoints
    Route::prefix('checkout')->group(function () {
        Route::post('/session', [CheckoutController::class, 'createSession']);
        Route::get('/verify/{sessionId}', [CheckoutController::class, 'verifySession']);
        Route::post('/mock-complete', [CheckoutController::class, 'mockComplete']);
    });
    Route::get('/tickets/{ticketCode}', [CheckoutController::class, 'ticket']);

    // 6. Stripe Webhooks Endpoint
    Route::post('/webhooks/stripe', [StripeWebhookController::class, 'handle']);

    // 7. Public Authentication Endpoints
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

    // 5. Protected Routes
    Route::middleware('auth:sanctum')->group(function () {
        // Admin-only metrics
        Route::middleware('role:admin')->get('/admin/dashboard-stats', [AdminDashboardController::class, 'stats']);

        // Admin CMS Management
        Route::middleware('role:admin')->prefix('admin/cms')->group(function () {
            Route::get('/settings', [AdminCmsController::class, 'getSettings']);
            Route::put('/settings', [AdminCmsController::class, 'updateSettings']);

            // Partners CRUD
            Route::get('/partners', [AdminCmsController::class, 'getPartners']);
            Route::post('/partners', [AdminCmsController::class, 'storePartner']);
            Route::put('/partners/{partner}', [AdminCmsController::class, 'updatePartner']);
            Route::delete('/partners/{partner}', [AdminCmsController::class, 'deletePartner']);

            // Contact Messages Management
            Route::get('/messages', [AdminCmsController::class, 'getMessages']);
            Route::get('/messages/{message}', [AdminCmsController::class, 'getMessage']);
            Route::patch('/messages/{message}/status', [AdminCmsController::class, 'updateMessageStatus']);
            Route::delete('/messages/{message}', [AdminCmsController::class, 'deleteMessage']);
        });

        // Admin Events Management
        Route::middleware('role:admin')->prefix('admin/events')->group(function () {
            Route::get('/', [AdminEventController::class, 'index']);
            Route::post('/', [AdminEventController::class, 'store']);
            Route::get('/{event}', [AdminEventController::class, 'show']);
            Route::put('/{event}', [AdminEventController::class, 'update']);
            Route::delete('/{event}', [AdminEventController::class, 'destroy']);
            Route::post('/{event}/schedules', [AdminEventController::class, 'storeSchedule']);
            Route::delete('/schedules/{schedule}', [AdminEventController::class, 'destroySchedule']);
            Route::patch('/{event}/status', [AdminEventController::class, 'updateStatus']);

            // Ticket Tiers for event
            Route::get('/{event}/ticket-tiers', [AdminTicketTierController::class, 'index']);
            Route::post('/{event}/ticket-tiers', [AdminTicketTierController::class, 'store']);

            // Event Team Assignments
            Route::get('/{event}/team', [AdminTeamController::class, 'eventTeam']);

            // Event Tasks
            Route::get('/{event}/tasks', [AdminTaskController::class, 'eventTasks']);
        });

        // Admin Ticket Tier Actions
        Route::middleware('role:admin')->prefix('admin/ticket-tiers')->group(function () {
            Route::put('/{tier}', [AdminTicketTierController::class, 'update']);
            Route::delete('/{tier}', [AdminTicketTierController::class, 'destroy']);
        });

        // Admin Bookings Management
        Route::middleware('role:admin')->prefix('admin/bookings')->group(function () {
            Route::get('/', [AdminBookingController::class, 'index']);
            Route::get('/{booking}', [AdminBookingController::class, 'show']);
            Route::patch('/{booking}/status', [AdminBookingController::class, 'updateStatus']);
        });

        // Admin Payments Ledger
        Route::middleware('role:admin')->prefix('admin/payments')->group(function () {
            Route::get('/', [AdminPaymentController::class, 'index']);
            Route::get('/{payment}', [AdminPaymentController::class, 'show']);
            Route::post('/{payment}/refund', [AdminPaymentController::class, 'refund']);
        });

        // Admin Team & Cadre Management
        Route::middleware('role:admin')->prefix('admin/team')->group(function () {
            Route::get('/', [AdminTeamController::class, 'index']);
            Route::post('/', [AdminTeamController::class, 'store']);
            Route::get('/stats', [AdminTeamController::class, 'stats']);
            Route::get('/{user}', [AdminTeamController::class, 'show']);
            Route::put('/{user}', [AdminTeamController::class, 'update']);
            Route::delete('/{user}', [AdminTeamController::class, 'destroy']);
            Route::post('/{user}/assign-event', [AdminTeamController::class, 'assignEvent']);
            Route::delete('/{user}/events/{event}', [AdminTeamController::class, 'unassignEvent']);
        });

        // Admin Tasks Management
        Route::middleware('role:admin')->prefix('admin/tasks')->group(function () {
            Route::get('/', [AdminTaskController::class, 'index']);
            Route::post('/', [AdminTaskController::class, 'store']);
            Route::get('/stats', [AdminTaskController::class, 'stats']);
            Route::get('/{task}', [AdminTaskController::class, 'show']);
            Route::put('/{task}', [AdminTaskController::class, 'update']);
            Route::delete('/{task}', [AdminTaskController::class, 'destroy']);
            Route::patch('/{task}/status', [AdminTaskController::class, 'updateStatus']);
        });

        // Team & Admin workspace
        Route::middleware('role:admin,team_member')->prefix('team')->group(function () {
            Route::get('/tasks-preview', [AdminDashboardController::class, 'teamPreview']);
            Route::get('/my-profile', [TeamWorkspaceController::class, 'myProfile']);
            Route::get('/my-events', [TeamWorkspaceController::class, 'myEvents']);
            Route::get('/my-tasks', [TeamTaskController::class, 'myTasks']);
            Route::patch('/tasks/{task}/status', [TeamTaskController::class, 'updateStatus']);
        });

        // Gate QR Ticket Check-in & Attendance Validation (Admin & Team Members)
        Route::middleware('role:admin,team_member')->prefix('checkin')->group(function () {
            Route::post('/verify', [CheckInController::class, 'verify']);
            Route::get('/events/{event}/stats', [CheckInController::class, 'stats']);
            Route::get('/history', [CheckInController::class, 'history']);
        });
    });
});

// Backward compatibility alias for testing
Route::get('/test', [HealthController::class, 'check']);
