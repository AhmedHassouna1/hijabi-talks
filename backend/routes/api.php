<?php

use App\Http\Controllers\Api\V1\Admin\AdminBookingController;
use App\Http\Controllers\Api\V1\Admin\AdminCmsController;
use App\Http\Controllers\Api\V1\Admin\AdminDashboardController;
use App\Http\Controllers\Api\V1\Admin\AdminDonationController;
use App\Http\Controllers\Api\V1\Admin\AdminEventController;
use App\Http\Controllers\Api\V1\Admin\AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\AdminRecruitmentController;
use App\Http\Controllers\Api\V1\Admin\AdminReportController;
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
use App\Http\Controllers\Api\V1\Public\DonationController;
use App\Http\Controllers\Api\V1\Public\EventController;
use App\Http\Controllers\Api\V1\Public\RecruitmentController;
use App\Http\Controllers\Api\V1\Public\StripeWebhookController;
use App\Http\Controllers\Api\V1\Public\ZeffyWebhookController;
use App\Http\Controllers\Api\V1\System\UiConfigController;
use App\Http\Controllers\Api\V1\Team\TeamTaskController;
use App\Http\Controllers\Api\V1\Team\TeamWorkspaceController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    Route::get('/health', [HealthController::class, 'check']);
    Route::get('/system/ui-config', [UiConfigController::class, 'config']);

    Route::prefix('cms')->group(function () {
        Route::get('/home', [CmsController::class, 'home']);
        Route::get('/about', [CmsController::class, 'about']);
        Route::get('/contact-info', [CmsController::class, 'contactInfo']);
        Route::post('/contact', [CmsController::class, 'submitContact'])->middleware('throttle:contact');
    });

    Route::prefix('events')->group(function () {
        Route::get('/', [EventController::class, 'index']);
        Route::get('/featured', [EventController::class, 'featured']);
        Route::get('/archive', [EventController::class, 'archive']);
        Route::get('/{slug}', [EventController::class, 'show']);
        Route::get('/{slug}/ticket-tiers', [BookingController::class, 'ticketTiers']);
    });

    Route::prefix('bookings')->group(function () {
        Route::post('/', [BookingController::class, 'store']);
        Route::get('/{booking_number}', [BookingController::class, 'show']);
    });

    Route::prefix('checkout')->group(function () {
        Route::post('/session', [CheckoutController::class, 'createSession']);
        Route::get('/verify/{sessionId}', [CheckoutController::class, 'verifySession']);
        Route::post('/mock-complete', [CheckoutController::class, 'mockComplete']);
    });
    Route::get('/tickets/{ticketCode}', [CheckoutController::class, 'ticket']);

    Route::post('/webhooks/stripe', [StripeWebhookController::class, 'handle']);
    Route::post('/webhooks/zeffy', [ZeffyWebhookController::class, 'handle']);

    Route::prefix('donations')->group(function () {
        Route::get('/config', [DonationController::class, 'config']);
        Route::post('/checkout', [DonationController::class, 'checkout'])->middleware('throttle:contact');
        Route::get('/verify/{sessionId}', [DonationController::class, 'verify']);
        Route::post('/mock-complete', [DonationController::class, 'mockComplete']);
        Route::get('/receipt/{donationNumber}', [DonationController::class, 'receipt']);
    });

    Route::prefix('recruitment')->group(function () {
        Route::get('/form', [RecruitmentController::class, 'form']);
        Route::post('/apply', [RecruitmentController::class, 'apply'])->middleware('throttle:contact');
    });

    Route::prefix('auth')->group(function () {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');
        Route::post('/forgot-password', [PasswordResetController::class, 'forgotPassword']);
        Route::post('/reset-password', [PasswordResetController::class, 'resetPassword']);

        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
            Route::post('/logout-all', [AuthController::class, 'logoutAll']);
        });
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/my-bookings', [BookingController::class, 'myBookings']);

        Route::middleware('role:admin')->get('/admin/dashboard-stats', [AdminDashboardController::class, 'stats']);

        Route::middleware('role:admin')->prefix('admin/reports')->group(function () {
            Route::get('/overview', [AdminReportController::class, 'overview']);
            Route::get('/export', [AdminReportController::class, 'export']);
        });

        Route::middleware('role:admin')->prefix('admin/cms')->group(function () {
            Route::get('/settings', [AdminCmsController::class, 'getSettings']);
            Route::put('/settings', [AdminCmsController::class, 'updateSettings']);

            Route::get('/hero-slides', [AdminCmsController::class, 'getHeroSlides']);
            Route::post('/hero-slides/upload', [AdminCmsController::class, 'uploadHeroSlide']);
            Route::post('/hero-slides', [AdminCmsController::class, 'storeHeroSlide']);
            Route::put('/hero-slides/{heroSlide}', [AdminCmsController::class, 'updateHeroSlide']);
            Route::delete('/hero-slides/{heroSlide}', [AdminCmsController::class, 'deleteHeroSlide']);

            Route::get('/partners', [AdminCmsController::class, 'getPartners']);
            Route::post('/partners', [AdminCmsController::class, 'storePartner']);
            Route::put('/partners/{partner}', [AdminCmsController::class, 'updatePartner']);
            Route::delete('/partners/{partner}', [AdminCmsController::class, 'deletePartner']);

            Route::get('/messages', [AdminCmsController::class, 'getMessages']);
            Route::get('/messages/{message}', [AdminCmsController::class, 'getMessage']);
            Route::patch('/messages/{message}/status', [AdminCmsController::class, 'updateMessageStatus']);
            Route::delete('/messages/{message}', [AdminCmsController::class, 'deleteMessage']);
        });

        Route::middleware('role:admin')->prefix('admin/events')->group(function () {
            Route::get('/', [AdminEventController::class, 'index']);
            Route::post('/', [AdminEventController::class, 'store']);
            Route::post('/upload-media', [AdminEventController::class, 'uploadMedia']);
            Route::get('/{event}', [AdminEventController::class, 'show']);
            Route::put('/{event}', [AdminEventController::class, 'update']);
            Route::delete('/{event}', [AdminEventController::class, 'destroy']);
            Route::post('/{event}/schedules', [AdminEventController::class, 'storeSchedule']);
            Route::delete('/schedules/{schedule}', [AdminEventController::class, 'destroySchedule']);
            Route::post('/{event}/media', [AdminEventController::class, 'storeMedia']);
            Route::delete('/media/{media}', [AdminEventController::class, 'destroyMedia']);
            Route::patch('/{event}/status', [AdminEventController::class, 'updateStatus']);

            Route::get('/{event}/ticket-tiers', [AdminTicketTierController::class, 'index']);
            Route::post('/{event}/ticket-tiers', [AdminTicketTierController::class, 'store']);

            Route::get('/{event}/team', [AdminTeamController::class, 'eventTeam']);

            Route::get('/{event}/tasks', [AdminTaskController::class, 'eventTasks']);
        });

        Route::middleware('role:admin')->prefix('admin/ticket-tiers')->group(function () {
            Route::put('/{tier}', [AdminTicketTierController::class, 'update']);
            Route::delete('/{tier}', [AdminTicketTierController::class, 'destroy']);
        });

        Route::middleware('role:admin')->prefix('admin/bookings')->group(function () {
            Route::get('/', [AdminBookingController::class, 'index']);
            Route::post('/grant', [AdminBookingController::class, 'grantComplimentary']);
            Route::get('/{booking}', [AdminBookingController::class, 'show']);
            Route::patch('/{booking}/status', [AdminBookingController::class, 'updateStatus']);
        });

        Route::middleware('role:admin')->prefix('admin/payments')->group(function () {
            Route::get('/', [AdminPaymentController::class, 'index']);
            Route::get('/{payment}', [AdminPaymentController::class, 'show']);
            Route::post('/{payment}/refund', [AdminPaymentController::class, 'refund']);
        });

        Route::middleware('role:admin')->post('/admin/zeffy/simulate', [ZeffyWebhookController::class, 'simulate']);

        Route::middleware('role:admin')->prefix('admin/donations')->group(function () {
            Route::get('/', [AdminDonationController::class, 'index']);
            Route::get('/stats', [AdminDonationController::class, 'stats']);
            Route::get('/{donation}', [AdminDonationController::class, 'show']);
            Route::post('/{donation}/resend-receipt', [AdminDonationController::class, 'resendReceipt']);
        });

        Route::middleware('role:admin')->prefix('admin/recruitment')->group(function () {
            Route::get('/form', [AdminRecruitmentController::class, 'getForm']);
            Route::put('/form', [AdminRecruitmentController::class, 'updateForm']);
            Route::patch('/form/toggle', [AdminRecruitmentController::class, 'toggleStatus']);
            Route::get('/applications', [AdminRecruitmentController::class, 'index']);
            Route::get('/applications/{application}', [AdminRecruitmentController::class, 'show']);
            Route::patch('/applications/{application}/status', [AdminRecruitmentController::class, 'updateStatus']);
            Route::post('/applications/{application}/promote', [AdminRecruitmentController::class, 'promote']);
        });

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

        Route::middleware('role:admin')->prefix('admin/tasks')->group(function () {
            Route::get('/', [AdminTaskController::class, 'index']);
            Route::post('/', [AdminTaskController::class, 'store']);
            Route::get('/stats', [AdminTaskController::class, 'stats']);
            Route::get('/{task}', [AdminTaskController::class, 'show']);
            Route::put('/{task}', [AdminTaskController::class, 'update']);
            Route::delete('/{task}', [AdminTaskController::class, 'destroy']);
            Route::patch('/{task}/status', [AdminTaskController::class, 'updateStatus']);
        });

        Route::middleware('role:admin,team_member')->prefix('team')->group(function () {
            Route::get('/tasks-preview', [AdminDashboardController::class, 'teamPreview']);
            Route::get('/my-profile', [TeamWorkspaceController::class, 'myProfile']);
            Route::get('/my-events', [TeamWorkspaceController::class, 'myEvents']);
            Route::get('/my-tasks', [TeamTaskController::class, 'myTasks']);
            Route::patch('/tasks/{task}/status', [TeamTaskController::class, 'updateStatus']);
        });

        Route::middleware('role:admin,team_member')->prefix('checkin')->group(function () {
            Route::post('/verify', [CheckInController::class, 'verify']);
            Route::get('/events/{event}/stats', [CheckInController::class, 'stats']);
            Route::get('/history', [CheckInController::class, 'history']);
        });
    });
});

Route::get('/test', [HealthController::class, 'check']);
