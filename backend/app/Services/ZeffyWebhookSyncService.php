<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\DonationStatus;
use App\Enums\PaymentStatus;
use App\Models\Booking;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Payment;
use App\Models\TicketTier;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ZeffyWebhookSyncService
{
    public function __construct(
        protected TicketService $ticketService,
        protected DonationService $donationService
    ) {
    }

    /**
     * Process an incoming Zeffy webhook payload idempotently.
     */
    public function processWebhookPayload(array $payload): array
    {
        $eventType = (string) ($payload['event'] ?? $payload['type'] ?? 'payment.completed');

        if (! in_array($eventType, ['payment.completed', 'payment.succeeded', 'donation.completed', 'ticket.purchased'], true)) {
            return [
                'received' => true,
                'ignored' => true,
                'reason' => "Unsupported event type: {$eventType}",
            ];
        }

        $data = is_array($payload['data']['object'] ?? null)
            ? $payload['data']['object']
            : (is_array($payload['data'] ?? null) ? $payload['data'] : $payload);

        $transactionId = (string) ($data['id'] ?? $data['payment_id'] ?? $data['transaction_id'] ?? '');
        if ($transactionId === '') {
            return [
                'received' => true,
                'ignored' => true,
                'reason' => 'Missing transaction ID.',
            ];
        }

        $campaignId = $data['campaign_id'] ?? $data['form_id'] ?? $data['metadata']['campaign_id'] ?? null;
        $eventIdMeta = $data['event_id'] ?? $data['metadata']['event_id'] ?? null;

        $matchedEvent = $this->resolveMatchedEvent($campaignId, $eventIdMeta);
        $explicitType = strtolower((string) ($data['payment_type'] ?? $data['type'] ?? $data['metadata']['payment_type'] ?? ''));

        $isTicketPurchase = $explicitType === 'ticket'
            || $explicitType === 'ticketing'
            || $eventType === 'ticket.purchased'
            || $matchedEvent !== null;

        if ($isTicketPurchase && $matchedEvent !== null) {
            return $this->syncTicketPurchase($transactionId, $matchedEvent, $data, $payload);
        }

        if ($isTicketPurchase && $matchedEvent === null) {
            Log::warning('Zeffy ticket webhook received but no matching event found.', [
                'transaction_id' => $transactionId,
                'campaign_id' => $campaignId,
            ]);

            return [
                'received' => true,
                'ignored' => true,
                'reason' => 'No matching event found for Zeffy campaign.',
            ];
        }

        return $this->syncDonation($transactionId, $data, $payload);
    }

    protected function resolveMatchedEvent(mixed $campaignId, mixed $eventIdMeta): ?Event
    {
        if (! empty($eventIdMeta)) {
            $event = Event::find($eventIdMeta);
            if ($event) {
                return $event;
            }
        }

        if (! empty($campaignId)) {
            return Event::where('zeffy_campaign_id', (string) $campaignId)->first();
        }

        return null;
    }

    protected function syncDonation(string $transactionId, array $data, array $rawPayload): array
    {
        $existing = Donation::where('external_transaction_id', $transactionId)->first();
        if ($existing && $existing->isCompleted()) {
            return [
                'received' => true,
                'idempotent' => true,
                'type' => 'donation',
                'donation_number' => $existing->donation_number,
            ];
        }

        $amount = $this->extractAmount($data);
        $currency = strtoupper((string) ($data['currency'] ?? 'CAD'));
        $donorEmail = strtolower(trim((string) ($data['email'] ?? $data['donor_email'] ?? $data['customer']['email'] ?? 'donor@zeffy.local')));
        $donorName = trim((string) ($data['name'] ?? $data['donor_name'] ?? $data['customer']['name'] ?? 'Zeffy Donor'));
        $donorPhone = ! empty($data['phone'] ?? $data['donor_phone'] ?? null)
            ? trim((string) ($data['phone'] ?? $data['donor_phone']))
            : null;

        $donation = DB::transaction(function () use ($existing, $transactionId, $amount, $currency, $donorEmail, $donorName, $donorPhone, $data, $rawPayload) {
            if ($existing) {
                $existing->update([
                    'status' => DonationStatus::COMPLETED,
                    'provider' => 'zeffy',
                    'payment_method' => 'zeffy',
                    'receipt_provider' => 'zeffy',
                    'payload' => $rawPayload,
                    'completed_at' => $existing->completed_at ?? now(),
                ]);

                return $existing->fresh();
            }

            return Donation::create([
                'donation_number' => 'DON-ZF-' . strtoupper(Str::random(8)),
                'donor_name' => $donorName !== '' ? $donorName : 'Zeffy Donor',
                'donor_email' => $donorEmail !== '' ? $donorEmail : 'donor@zeffy.local',
                'donor_phone' => $donorPhone,
                'is_anonymous' => (bool) ($data['is_anonymous'] ?? false),
                'message' => ! empty($data['message']) ? trim((string) $data['message']) : null,
                'amount' => $amount,
                'currency' => strlen($currency) === 3 ? $currency : 'CAD',
                'payment_method' => 'zeffy',
                'provider' => 'zeffy',
                'status' => DonationStatus::COMPLETED,
                'external_transaction_id' => $transactionId,
                'receipt_provider' => 'zeffy',
                'payload' => $rawPayload,
                'completed_at' => now(),
            ]);
        });

        // Note: Tax receipt email is intentionally NOT sent from our backend
        // because Zeffy issues the official Canadian tax receipt directly.
        return [
            'received' => true,
            'type' => 'donation',
            'donation_number' => $donation->donation_number,
        ];
    }

    protected function syncTicketPurchase(string $transactionId, Event $event, array $data, array $rawPayload): array
    {
        $existingPayment = Payment::where('external_transaction_id', $transactionId)->first();
        if ($existingPayment && $existingPayment->status === PaymentStatus::SUCCEEDED) {
            return [
                'received' => true,
                'idempotent' => true,
                'type' => 'ticket',
                'booking_number' => $existingPayment->booking?->booking_number,
            ];
        }

        $customerEmail = strtolower(trim((string) ($data['email'] ?? $data['customer_email'] ?? $data['customer']['email'] ?? '')));
        $customerName = trim((string) ($data['name'] ?? $data['customer_name'] ?? $data['customer']['name'] ?? 'Zeffy Attendee'));
        $customerPhone = ! empty($data['phone'] ?? $data['customer_phone'] ?? null)
            ? trim((string) ($data['phone'] ?? $data['customer_phone']))
            : null;
        $amount = $this->extractAmount($data);
        $currency = strtoupper((string) ($data['currency'] ?? $event->currency ?? 'CAD'));
        $quantity = max(1, (int) ($data['quantity'] ?? $data['total_quantity'] ?? 1));

        $result = DB::transaction(function () use (
            $transactionId,
            $event,
            $customerEmail,
            $customerName,
            $customerPhone,
            $amount,
            $currency,
            $quantity,
            $data,
            $rawPayload
        ) {
            $user = $customerEmail !== '' ? User::where('email', $customerEmail)->first() : null;
            $tier = $this->resolveTicketTier($event, $data);

            $unitPrice = $quantity > 0 ? round($amount / $quantity, 2) : $amount;

            $booking = Booking::create([
                'event_id' => $event->id,
                'user_id' => $user?->id,
                'customer_name' => $customerName !== '' ? $customerName : 'Zeffy Attendee',
                'customer_email' => $customerEmail !== '' ? $customerEmail : 'attendee@zeffy.local',
                'customer_phone' => $customerPhone,
                'total_quantity' => $quantity,
                'total_amount' => $amount,
                'currency' => strlen($currency) === 3 ? $currency : 'CAD',
                'status' => BookingStatus::CONFIRMED,
                'expires_at' => null,
                'notes' => 'Synced automatically from Zeffy payment ' . $transactionId,
            ]);

            if ($tier) {
                $booking->items()->create([
                    'ticket_tier_id' => $tier->id,
                    'quantity' => $quantity,
                    'unit_price' => $unitPrice,
                    'subtotal' => $amount,
                    'attendee_details' => $data['attendee_details'] ?? null,
                ]);
            }

            $payment = Payment::create([
                'booking_id' => $booking->id,
                'payment_method' => 'zeffy',
                'provider' => 'zeffy',
                'external_transaction_id' => $transactionId,
                'amount' => $amount,
                'currency' => strlen($currency) === 3 ? $currency : 'CAD',
                'status' => PaymentStatus::SUCCEEDED,
                'payload' => $rawPayload,
            ]);

            $tickets = $this->ticketService->issueTicketsForBooking($booking, $payment, true);

            return [
                'booking' => $booking,
                'payment' => $payment,
                'tickets_count' => $tickets->count(),
            ];
        });

        return [
            'received' => true,
            'type' => 'ticket',
            'booking_number' => $result['booking']->booking_number,
            'tickets_issued' => $result['tickets_count'],
        ];
    }

    protected function resolveTicketTier(Event $event, array $data): ?TicketTier
    {
        $tierId = $data['ticket_tier_id'] ?? $data['metadata']['ticket_tier_id'] ?? null;
        if ($tierId) {
            $tier = TicketTier::where('event_id', $event->id)->find($tierId);
            if ($tier) {
                return $tier;
            }
        }

        $tierName = $data['tier_name'] ?? $data['ticket_name'] ?? null;
        if ($tierName) {
            $tier = TicketTier::where('event_id', $event->id)
                ->where(function ($q) use ($tierName) {
                    $q->where('name_en', $tierName)->orWhere('name_ar', $tierName);
                })
                ->first();
            if ($tier) {
                return $tier;
            }
        }

        return TicketTier::where('event_id', $event->id)->orderBy('sort_order')->first();
    }

    protected function extractAmount(array $data): float
    {
        if (isset($data['amount_cents']) && is_numeric($data['amount_cents'])) {
            return round(((float) $data['amount_cents']) / 100, 2);
        }

        if (isset($data['amount']) && is_numeric($data['amount'])) {
            return round((float) $data['amount'], 2);
        }

        return 0.00;
    }
}
