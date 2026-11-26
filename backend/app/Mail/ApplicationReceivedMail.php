<?php

namespace App\Mail;

use App\Models\RecruitmentApplication;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ApplicationReceivedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(public RecruitmentApplication $application)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "تأكيد استلام طلب الانضمام للفريق - Hijabi Talks ({$this->application->application_number})",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.application-received',
        );
    }
}
