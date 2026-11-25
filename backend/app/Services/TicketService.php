<?php

namespace App\Services;

use App\Enums\BookingStatus;
use App\Enums\PaymentStatus;
use App\Enums\TicketStatus;
use App\Mail\TicketIssuedMail;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class TicketService
{
    /**
     * Issue individual digital ticket records for a confirmed booking (Idempotent).
     *
     * @return Collection<int, Ticket>
     */
    public function issueTicketsForBooking(Booking $booking, ?Payment $payment = null): Collection
    {
        return DB::transaction(function () use ($booking, $payment) {
            // 1. Check if tickets were already issued (Idempotency Protection)
            $existingTickets = Ticket::with(['ticketTier', 'booking.event'])
                ->where('booking_id', $booking->id)
                ->get();

            if ($existingTickets->isNotEmpty()) {
                // Ensure booking and payment status are updated to confirmed/succeeded
                $booking->update([
                    'status' => BookingStatus::CONFIRMED,
                    'expires_at' => null,
                ]);

                if ($payment && $payment->status !== PaymentStatus::SUCCEEDED) {
                    $payment->update(['status' => PaymentStatus::SUCCEEDED]);
                }

                return $existingTickets;
            }

            // 2. Mark booking as confirmed
            $booking->update([
                'status' => BookingStatus::CONFIRMED,
                'expires_at' => null,
            ]);

            // 3. Mark payment as succeeded if provided
            if ($payment) {
                $payment->update([
                    'status' => PaymentStatus::SUCCEEDED,
                ]);
            }

            // 4. Generate individual tickets for each seat
            $issuedTickets = new Collection();
            $booking->loadMissing(['items.ticketTier', 'event']);

            foreach ($booking->items as $item) {
                $attendees = $item->attendee_details ?: [];

                for ($i = 0; $i < $item->quantity; $i++) {
                    $attendeeName = ! empty($attendees[$i]['name'])
                        ? $attendees[$i]['name']
                        : $booking->customer_name;

                    $attendeeEmail = ! empty($attendees[$i]['email'])
                        ? $attendees[$i]['email']
                        : $booking->customer_email;

                    $ticket = Ticket::create([
                        'booking_id' => $booking->id,
                        'booking_item_id' => $item->id,
                        'ticket_tier_id' => $item->ticket_tier_id,
                        'attendee_name' => $attendeeName,
                        'attendee_email' => $attendeeEmail,
                        'status' => TicketStatus::VALID,
                    ]);

                    $issuedTickets->push($ticket);
                }
            }

            // 5. Send confirmation email (with exception safety so mail server failure does not abort payment)
            try {
                Mail::to($booking->customer_email)->send(new TicketIssuedMail($booking));
            } catch (\Throwable $e) {
                Log::warning('Could not send ticket confirmation email: ' . $e->getMessage(), [
                    'booking_id' => $booking->id,
                ]);
            }

            return $issuedTickets->load(['ticketTier', 'booking.event']);
        });
    }

    /**
     * Cancel or refund tickets for a booking.
     */
    public function cancelTicketsForBooking(Booking $booking, TicketStatus $status = TicketStatus::REFUNDED): void
    {
        Ticket::where('booking_id', $booking->id)
            ->update(['status' => $status->value]);
    }
}
