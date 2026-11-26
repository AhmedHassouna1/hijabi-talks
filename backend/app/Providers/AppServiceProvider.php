<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{

    public function register(): void
    {

    }

    public function boot(): void
    {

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

        RateLimiter::for('contact', function (Request $request) {
            return Limit::perMinute(5)
                ->by($request->ip())
                ->response(function () {
                    return response()->json([
                        'success' => false,
                        'status' => 429,
                        'message' => 'لقد تم إرسال عدد كبير من الرسائل من هذا الجهاز، يرجى المحاولة بعد قليل / Too many inquiries submitted. Please try again later.',
                        'data' => null,
                        'errors' => null,
                        'timestamp' => now()->toIso8601String(),
                    ], 429);
                });
        });
    }
}
