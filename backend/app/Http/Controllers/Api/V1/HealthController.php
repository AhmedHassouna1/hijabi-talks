<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

class HealthController extends BaseApiController
{
    /**
     * Check system health and service availability.
     *
     * @return JsonResponse
     */
    public function check(): JsonResponse
    {
        $dbStatus = 'disconnected';
        $dbError = null;

        try {
            DB::connection()->getPdo();
            $dbStatus = 'connected';
        } catch (Throwable $e) {
            $dbError = $e->getMessage();
        }

        $cacheStatus = 'disconnected';
        try {
            Cache::put('health_check_ping', 'pong', 10);
            if (Cache::get('health_check_ping') === 'pong') {
                $cacheStatus = 'connected';
            }
        } catch (Throwable) {
            $cacheStatus = 'error';
        }

        $isHealthy = $dbStatus === 'connected';

        $data = [
            'app' => [
                'name' => config('app.name'),
                'env' => config('app.env'),
                'debug' => config('app.debug'),
                'version' => '1.0.0',
                'api_version' => 'v1',
                'locale' => app()->getLocale(),
                'fallback_locale' => config('app.fallback_locale'),
                'timezone' => config('app.timezone'),
            ],
            'services' => [
                'database' => [
                    'status' => $dbStatus,
                    'connection' => config('database.default'),
                    'error' => $dbError,
                ],
                'cache' => [
                    'status' => $cacheStatus,
                    'driver' => config('cache.default'),
                ],
            ],
            'runtime' => [
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
            ],
        ];

        if (! $isHealthy) {
            return $this->errorResponse(
                'System health check degraded',
                503,
                $data
            );
        }

        return $this->successResponse(
            $data,
            'System is healthy and operational'
        );
    }
}
