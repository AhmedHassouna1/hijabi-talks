<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Services\ZeffyService;
use App\Services\ZeffyWebhookSyncService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ZeffyWebhookController extends Controller
{
    public function handle(
        Request $request,
        ZeffyService $zeffyService,
        ZeffyWebhookSyncService $syncService
    ): JsonResponse {
        $rawPayload = $request->getContent();
        $signatureHeader = $request->header('X-Zeffy-Signature') ?: $request->header('Zeffy-Signature');
        $secretHeader = $request->header('X-Webhook-Secret') ?: $request->header('Authorization');

        if (! $zeffyService->verifyWebhookSignature($rawPayload, $signatureHeader, $secretHeader)) {
            Log::warning('Rejected Zeffy webhook with invalid signature or secret.');

            return response()->json([
                'error' => 'Invalid Zeffy webhook signature.',
            ], 401);
        }

        $payload = json_decode($rawPayload, true);
        if (! is_array($payload)) {
            return response()->json(['error' => 'Invalid JSON payload.'], 400);
        }

        $result = $syncService->processWebhookPayload($payload);

        return response()->json($result);
    }

    /**
     * Non-production admin simulator to test Zeffy webhook sync end-to-end
     * before real Zeffy credentials are connected.
     */
    public function simulate(Request $request, ZeffyWebhookSyncService $syncService): JsonResponse
    {
        if (app()->isProduction()) {
            return response()->json([
                'success' => false,
                'message' => 'Zeffy webhook simulator is disabled in production.',
            ], 403);
        }

        $validated = $request->validate([
            'type' => ['required', 'in:donation,ticket'],
            'amount' => ['required', 'numeric', 'min:1'],
            'currency' => ['sometimes', 'string', 'size:3'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:30'],
            'event_id' => ['required_if:type,ticket', 'nullable', 'integer', 'exists:events,id'],
            'ticket_tier_id' => ['nullable', 'integer', 'exists:ticket_tiers,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:20'],
            'message' => ['nullable', 'string', 'max:500'],
        ]);

        $payload = [
            'event' => 'payment.completed',
            'data' => [
                'id' => 'zf_sim_' . Str::random(16),
                'payment_type' => $validated['type'],
                'amount' => (float) $validated['amount'],
                'currency' => strtoupper($validated['currency'] ?? 'CAD'),
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'event_id' => $validated['event_id'] ?? null,
                'ticket_tier_id' => $validated['ticket_tier_id'] ?? null,
                'quantity' => $validated['quantity'] ?? 1,
                'message' => $validated['message'] ?? null,
            ],
        ];

        $result = $syncService->processWebhookPayload($payload);

        return response()->json([
            'success' => true,
            'message' => 'Simulated Zeffy webhook processed successfully.',
            'data' => $result,
        ]);
    }
}
