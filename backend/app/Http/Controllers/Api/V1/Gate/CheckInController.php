<?php

namespace App\Http\Controllers\Api\V1\Gate;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\Gate\VerifyCheckInRequest;
use App\Http\Resources\CheckInLogResource;
use App\Http\Resources\TicketResource;
use App\Models\Event;
use App\Services\CheckInService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CheckInController extends BaseApiController
{
    public function __construct(
        protected CheckInService $checkInService
    ) {}

    /**
     * Validate and process gate ticket check-in.
     */
    public function verify(VerifyCheckInRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $scannedBy = $request->user();

        $result = $this->checkInService->validateAndCheckIn(
            ticketCode: $validated['ticket_code'],
            securityHash: $validated['security_hash'] ?? null,
            scannedBy: $scannedBy,
            eventId: isset($validated['event_id']) ? (int) $validated['event_id'] : null
        );

        if ($result['success']) {
            return $this->successResponse(
                new TicketResource($result['ticket']),
                $result['message'],
                200
            );
        }

        // Handle specific business error conditions
        return match ($result['status']) {
            'duplicate' => $this->errorResponse(
                $result['message'],
                409,
                [
                    'ticket' => new TicketResource($result['ticket']),
                    'first_used_at' => $result['first_used_at'],
                    'checked_in_by' => $result['checked_in_by'],
                ]
            ),
            'not_found' => $this->errorResponse($result['message'], 404),
            'invalid_status' => $this->errorResponse(
                $result['message'],
                422,
                ['ticket' => $result['ticket'] ? new TicketResource($result['ticket']) : null]
            ),
            'wrong_event' => $this->errorResponse(
                $result['message'],
                422,
                ['ticket' => new TicketResource($result['ticket'])]
            ),
            'hash_mismatch' => $this->errorResponse(
                $result['message'],
                422,
                ['ticket' => new TicketResource($result['ticket'])]
            ),
            default => $this->errorResponse($result['message'], 400),
        };
    }

    /**
     * Get live attendance KPIs for an event.
     */
    public function stats(Event $event): JsonResponse
    {
        $stats = $this->checkInService->getEventCheckInStats($event);

        return $this->successResponse(
            $stats,
            'Live attendance stats retrieved successfully'
        );
    }

    /**
     * Get gatekeeper's recent check-in scan history.
     */
    public function history(Request $request): JsonResponse
    {
        $user = $request->user();
        $limit = min(50, max(5, (int) $request->input('limit', 20)));

        $history = $this->checkInService->getGatekeeperHistory($user, $limit);

        return $this->successResponse(
            CheckInLogResource::collection($history),
            'Gatekeeper check-in history retrieved successfully'
        );
    }
}
