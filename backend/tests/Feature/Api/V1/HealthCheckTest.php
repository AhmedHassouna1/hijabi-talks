<?php

namespace Tests\Feature\Api\V1;

use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    /**
     * Test the API v1 health check endpoint.
     */
    public function test_health_check_returns_successful_standardized_response(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'status',
                'message',
                'data' => [
                    'app' => [
                        'name',
                        'env',
                        'debug',
                        'version',
                        'api_version',
                        'locale',
                        'fallback_locale',
                        'timezone',
                    ],
                    'services' => [
                        'database' => [
                            'status',
                            'connection',
                        ],
                        'cache' => [
                            'status',
                            'driver',
                        ],
                    ],
                    'runtime' => [
                        'php_version',
                        'laravel_version',
                    ],
                ],
                'errors',
                'timestamp',
            ])
            ->assertJson([
                'success' => true,
                'status' => 200,
                'data' => [
                    'services' => [
                        'database' => [
                            'status' => 'connected',
                        ],
                    ],
                ],
            ]);
    }

    /**
     * Test standardized 404 error format for non-existent API routes.
     */
    public function test_non_existent_api_route_returns_standardized_404_json(): void
    {
        $response = $this->getJson('/api/v1/non-existent-route-xyz');

        $response->assertStatus(404)
            ->assertJsonStructure([
                'success',
                'status',
                'message',
                'data',
                'errors',
                'timestamp',
            ])
            ->assertJson([
                'success' => false,
                'status' => 404,
                'message' => 'Requested resource not found',
                'data' => null,
            ]);
    }
}
