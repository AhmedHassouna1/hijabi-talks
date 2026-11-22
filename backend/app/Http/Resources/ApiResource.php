<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApiResource extends JsonResource
{
    /**
     * Additional meta data for standardized API response.
     *
     * @var string
     */
    protected string $message = 'Data retrieved successfully';

    /**
     * Set a custom response message.
     *
     * @param string $message
     * @return $this
     */
    public function withMessage(string $message): self
    {
        $this->message = $message;
        return $this;
    }

    /**
     * Customize the outgoing response for the resource.
     *
     * @param Request $request
     * @param \Illuminate\Http\JsonResponse $response
     * @return void
     */
    public function withResponse(Request $request, \Illuminate\Http\JsonResponse $response): void
    {
        $data = $response->getData(true);

        $response->setData([
            'success' => true,
            'status' => $response->getStatusCode(),
            'message' => $this->message,
            'data' => $data['data'] ?? $data,
            'errors' => null,
            'timestamp' => now()->toIso8601String(),
        ]);
    }
}
