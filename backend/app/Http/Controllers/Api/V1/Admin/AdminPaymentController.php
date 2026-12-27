<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\PaymentStatus;
use App\Enums\TicketStatus;
use App\Http\Controllers\Api\V1\BaseApiController;
use App\Http\Resources\PaymentResource;
use App\Models\Payment;
use App\Services\TicketService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPaymentController extends BaseApiController
{

    public function index(Request $request): JsonResponse
    {
        $query = Payment::with(['booking.event'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $search = '%' . $request->string('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('stripe_session_id', 'like', $search)
                    ->orWhere('stripe_payment_intent_id', 'like', $search)
                    ->orWhere('external_transaction_id', 'like', $search)
                    ->orWhereHas('booking', function ($b) use ($search) {
                        $b->where('booking_number', 'like', $search)
                            ->orWhere('customer_name', 'like', $search)
                            ->orWhere('customer_email', 'like', $search);
                    });
            });
        }

        $perPage = min(100, max(5, $request->integer('per_page', 15)));
        $payments = $query->paginate($perPage);

        $stats = [
            'total_revenue' => (float) Payment::where('status', PaymentStatus::SUCCEEDED->value)->sum('amount'),
            'succeeded_count' => Payment::where('status', PaymentStatus::SUCCEEDED->value)->count(),
            'pending_count' => Payment::where('status', PaymentStatus::PENDING->value)->count(),
            'failed_count' => Payment::where('status', PaymentStatus::FAILED->value)->count(),
            'refunded_count' => Payment::where('status', PaymentStatus::REFUNDED->value)->count(),
        ];

        return $this->successResponse([
            'payments' => PaymentResource::collection($payments->items()),
            'pagination' => [
                'total' => $payments->total(),
                'per_page' => $payments->perPage(),
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
            ],
            'stats' => $stats,
        ], 'Payments ledger retrieved successfully');
    }

    public function show(Payment $payment): JsonResponse
    {
        $payment->load(['booking.event', 'booking.tickets.ticketTier']);

        return $this->successResponse(
            new PaymentResource($payment),
            'Payment details retrieved successfully'
        );
    }

    public function refund(Payment $payment, TicketService $ticketService): JsonResponse
    {
        if ($payment->status !== PaymentStatus::SUCCEEDED) {
            return $this->errorResponse('Only succeeded payments can be refunded.', 422);
        }

        $payment->update(['status' => PaymentStatus::REFUNDED]);

        if ($payment->booking) {
            $ticketService->cancelTicketsForBooking($payment->booking, TicketStatus::REFUNDED);
        }

        $message = ($payment->provider === 'zeffy' || $payment->payment_method === 'zeffy')
            ? 'Tickets cancelled and payment marked as refunded. Note: Please process the financial refund directly in your Zeffy dashboard.'
            : 'Payment refunded and tickets cancelled successfully';

        return $this->successResponse(
            new PaymentResource($payment->fresh(['booking.event'])),
            $message
        );
    }
}
