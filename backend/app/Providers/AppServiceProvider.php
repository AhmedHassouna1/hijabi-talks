<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Configure strict rate limiter for login attempts (5 attempts per minute)
        RateLimiter::for('login', function (Request $request) {
            $email = (string) $request->input('email');

            return Limit::perMinute(5)
                ->by($email . '|' . $request->ip())
                ->response(function () {
                    return response()->json([
                        'success' => false,
                        'status' => 429,
                        'message' => 'لقد تجاوزت الحد المسموح لمحاولات تسجيل الدخول، يرجى المحاولة بعد دقيقة / Too many login attempts. Please try again later.',
                        'data' => null,
                        'errors' => null,
                        'timestamp' => now()->toIso8601String(),
                    ], 429);
                });
        });
    }
}
