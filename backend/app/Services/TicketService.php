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

    public function issueTicketsForBooking(Booking $booking, ?Payment $payment = null, bool $sendEmail = true): Collection
    {
        return DB::transaction(function () use ($booking, $payment, $sendEmail) {
            // 1. Check if tickets were already issued (Idempotency Protection)
            $existingTickets = Ticket::with(['ticketTier', 'booking.event'])
                ->where('booking_id', $booking->id)
                ->get();

            if ($existingTickets->isNotEmpty()) {

                $booking->update([
                    'status' => BookingStatus::CONFIRMED,
                    'expires_at' => null,
                ]);

                if ($payment && $payment->status !== PaymentStatus::SUCCEEDED) {
                    $payment->update(['status' => PaymentStatus::SUCCEEDED]);
                }

                return $existingTickets;
            }

            $booking->update([
                'status' => BookingStatus::CONFIRMED,
                'expires_at' => null,
            ]);

            if ($payment) {
                $payment->update([
                    'status' => PaymentStatus::SUCCEEDED,
                ]);
            }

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

            if ($sendEmail) {
                try {
                    Mail::to($booking->customer_email)->send(new TicketIssuedMail($booking));
                } catch (\Throwable $e) {
                    Log::warning('Could not send ticket confirmation email: ' . $e->getMessage(), [
                        'booking_id' => $booking->id,
                    ]);
                }
            }

            return $issuedTickets->load(['ticketTier', 'booking.event']);
        });
    }

    public function cancelTicketsForBooking(Booking $booking, TicketStatus $status = TicketStatus::REFUNDED): void
    {
        Ticket::where('booking_id', $booking->id)
            ->update(['status' => $status->value]);
    }
}
