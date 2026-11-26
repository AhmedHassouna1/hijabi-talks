<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApiResource extends JsonResource
{
    /**
     * @var string
 */
    protected string $message = 'Data retrieved successfully';

    public function withMessage(string $message): self
    {
        $this->message = $message;
        return $this;
    }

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
