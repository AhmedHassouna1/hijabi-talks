<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class TicketIssuedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Booking $booking)
    {
        $this->booking->loadMissing(['event', 'items.ticketTier', 'tickets']);
    }

    public function envelope(): Envelope
    {
        $eventTitle = $this->booking->event?->title_ar ?: 'Hijabi Talks Event';

        return new Envelope(
            subject: "تأكيد الحجز والتذاكر الإلكترونية: {$eventTitle} ({$this->booking->booking_number})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.ticket-issued',
        );
    }
}
