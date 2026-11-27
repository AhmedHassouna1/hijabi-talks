<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Requests\CreateDonationRequest;
use App\Http\Resources\DonationResource;
use App\Models\Donation;
use App\Services\DonationService;
use App\Services\StripeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DonationController extends BaseApiController
{
    public function __construct(protected DonationService $donationService)
    {
    }

    public function config(): JsonResponse
    {
        return $this->successResponse(
            $this->donationService->getPublicConfig(),
            'Donation configuration retrieved successfully'
        );
    }

    public function checkout(CreateDonationRequest $request, StripeService $stripeService): JsonResponse
    {
        $result = $this->donationService->initiateDonationCheckout(
            $request->validated(),
            $stripeService
        );

        return $this->successResponse([
            'donation' => new DonationResource($result['donation']),
            'session_id' => $result['session_id'],
            'checkout_url' => $result['checkout_url'],
        ], 'Donation checkout session created successfully', 201);
    }

    public function verify(string $sessionId): JsonResponse
    {
        $donation = Donation::where('stripe_session_id', $sessionId)->firstOrFail();

        return $this->successResponse(
            new DonationResource($donation),
            'Donation session retrieved successfully'
        );
    }

    public function mockComplete(Request $request): JsonResponse
    {
        if (app()->isProduction()) {
            return $this->errorResponse('Mock donation endpoints are disabled in production.', 403);
        }

        $validated = $request->validate([
            'session_id' => ['required', 'string', 'exists:donations,stripe_session_id'],
        ]);

        $donation = Donation::where('stripe_session_id', $validated['session_id'])->firstOrFail();
        $completed = $this->donationService->completeDonation($donation);

        return $this->successResponse(
            new DonationResource($completed),
            'Mock donation completed successfully'
        );
    }

    public function receipt(string $donationNumber): JsonResponse
    {
        $donation = Donation::where('donation_number', $donationNumber)->firstOrFail();

        return $this->successResponse(
            new DonationResource($donation),
            'Donation receipt retrieved successfully'
        );
    }
}
