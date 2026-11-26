<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Resources\AdminDonationResource;
use App\Models\Donation;
use App\Services\DonationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminDonationController extends BaseApiController
{
    public function __construct(protected DonationService $donationService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Donation::query()->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $search = '%' . $request->string('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('donation_number', 'like', $search)
                    ->orWhere('donor_name', 'like', $search)
                    ->orWhere('donor_email', 'like', $search)
                    ->orWhere('stripe_session_id', 'like', $search);
            });
        }

        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date('date_from'));
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date('date_to'));
        }

        $perPage = min(100, max(5, $request->integer('per_page', 15)));
        $donations = $query->paginate($perPage);

        return $this->successResponse([
            'donations' => AdminDonationResource::collection($donations->items()),
            'pagination' => [
                'total' => $donations->total(),
                'per_page' => $donations->perPage(),
                'current_page' => $donations->currentPage(),
                'last_page' => $donations->lastPage(),
            ],
            'stats' => $this->donationService->getAdminStats(),
        ], 'Donations ledger retrieved successfully');
    }

    public function stats(): JsonResponse
    {
        return $this->successResponse(
            $this->donationService->getAdminStats(),
            'Donation statistics retrieved successfully'
        );
    }

    public function show(Donation $donation): JsonResponse
    {
        return $this->successResponse(
            new AdminDonationResource($donation),
            'Donation details retrieved successfully'
        );
    }

    public function resendReceipt(Donation $donation): JsonResponse
    {
        if (! $donation->isCompleted()) {
            return $this->errorResponse(
                'Receipt can only be sent for completed donations.',
                422
            );
        }

        $this->donationService->dispatchReceiptEmail($donation);

        return $this->successResponse(
            new AdminDonationResource($donation->fresh()),
            'Donation receipt queued for delivery'
        );
    }
}
