<?php

namespace App\Services;

use App\Enums\TicketStatus;
use App\Models\Event;
use App\Models\Ticket;
use App\Models\TicketCheckin;
use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

class CheckInService
{

    public function validateAndCheckIn(
        string $ticketCode,
        ?string $securityHash = null,
        ?User $scannedBy = null,
        ?int $eventId = null
    ): array {
        return DB::transaction(function () use ($ticketCode, $securityHash, $scannedBy, $eventId) {
            // 1. Lock ticket record to prevent race conditions across gates
            $ticket = Ticket::with(['booking.event', 'ticketTier', 'checkedInBy'])
                ->where('ticket_code', trim($ticketCode))
                ->lockForUpdate()
                ->first();

            if (! $ticket) {
                return [
                    'status' => 'not_found',
                    'success' => false,
                    'message' => 'Ticket code not found. Please verify the code or QR code.',
                    'ticket' => null,
                ];
            }

            $event = $ticket->booking?->event;
            $eventRecordId = $event?->id ?? $eventId;

            if ($ticket->status === TicketStatus::USED) {
                if ($eventRecordId) {
                    TicketCheckin::create([
                        'ticket_id' => $ticket->id,
                        'event_id' => $eventRecordId,
                        'scanned_by' => $scannedBy?->id,
                        'status' => 'duplicate_attempt',
                        'scanned_at' => now(),
                        'notes' => 'Attempted re-scan. First check-in occurred at: ' . $ticket->used_at,
                    ]);
                }

                return [
                    'status' => 'duplicate',
                    'success' => false,
                    'message' => 'Warning: This ticket has already been used for entry!',
                    'ticket' => $ticket,
                    'first_used_at' => $ticket->used_at?->toISOString(),
                    'checked_in_by' => $ticket->checkedInBy?->name,
                ];
            }

            if ($ticket->status !== TicketStatus::VALID) {
                if ($eventRecordId) {
                    TicketCheckin::create([
                        'ticket_id' => $ticket->id,
                        'event_id' => $eventRecordId,
                        'scanned_by' => $scannedBy?->id,
                        'status' => 'invalid_status',
                        'scanned_at' => now(),
                        'notes' => 'Ticket status is: ' . $ticket->status->value,
                    ]);
                }

                return [
                    'status' => 'invalid_status',
                    'success' => false,
                    'message' => 'Ticket is invalid (' . $ticket->status->value . '). Entry not permitted.',
                    'ticket' => $ticket,
                ];
            }

            if ($eventId && $event && $event->id !== (int) $eventId) {
                TicketCheckin::create([
                    'ticket_id' => $ticket->id,
                    'event_id' => $eventId,
                    'scanned_by' => $scannedBy?->id,
                    'status' => 'wrong_event',
                    'scanned_at' => now(),
                    'notes' => 'Ticket is for event: ' . $event->title_en,
                ]);

                return [
                    'status' => 'wrong_event',
                    'success' => false,
                    'message' => "This ticket is for a different event: '{$event->title_en}'.",
                    'ticket' => $ticket,
                ];
            }

            if ($event && $event->hasEnded()) {
                TicketCheckin::create([
                    'ticket_id' => $ticket->id,
                    'event_id' => $event->id,
                    'scanned_by' => $scannedBy?->id,
                    'status' => 'event_ended',
                    'scanned_at' => now(),
                    'notes' => 'Event has already ended at: ' . ($event->end_date?->toISOString() ?? 'completed'),
                ]);

                return [
                    'status' => 'event_ended',
                    'success' => false,
                    'message' => 'This event has already ended. Ticket entry is no longer valid.',
                    'ticket' => $ticket,
                ];
            }

            if ($securityHash && $ticket->security_hash !== $securityHash) {
                if ($eventRecordId) {
                    TicketCheckin::create([
                        'ticket_id' => $ticket->id,
                        'event_id' => $eventRecordId,
                        'scanned_by' => $scannedBy?->id,
                        'status' => 'hash_mismatch',
                        'scanned_at' => now(),
                        'notes' => 'Cryptographic security hash mismatch.',
                    ]);
                }

                return [
                    'status' => 'hash_mismatch',
                    'success' => false,
                    'message' => 'Security token mismatch. Possible forged QR code.',
                    'ticket' => $ticket,
                ];
            }

            // 6. Valid Single-Use Check-in: Atomic Status Transition
            $ticket->update([
                'status' => TicketStatus::USED,
                'used_at' => now(),
                'checked_in_by' => $scannedBy?->id,
            ]);

            if ($eventRecordId) {
                TicketCheckin::create([
                    'ticket_id' => $ticket->id,
                    'event_id' => $eventRecordId,
                    'scanned_by' => $scannedBy?->id,
                    'status' => 'success',
                    'scanned_at' => now(),
                    'notes' => 'Successful gate entry check-in.',
                ]);
            }

            return [
                'status' => 'success',
                'success' => true,
                'message' => 'Check-in confirmed! Welcome to the event.',
                'ticket' => $ticket->fresh(['booking.event', 'ticketTier', 'checkedInBy']),
            ];
        });
    }

    public function getEventCheckInStats(Event $event): array
    {
        $totalIssued = Ticket::whereHas('booking', function ($q) use ($event) {
            $q->where('event_id', $event->id);
        })->count();

        $totalAttended = Ticket::whereHas('booking', function ($q) use ($event) {
            $q->where('event_id', $event->id);
        })->where('status', TicketStatus::USED->value)->count();

        $remaining = max(0, $totalIssued - $totalAttended);
        $attendanceRate = $totalIssued > 0 ? round(($totalAttended / $totalIssued) * 100, 1) : 0.0;

        $recentCheckins = TicketCheckin::with(['ticket.ticketTier', 'scanner'])
            ->where('event_id', $event->id)
            ->where('status', 'success')
            ->latest('scanned_at')
            ->limit(10)
            ->get();

        return [
            'event_id' => $event->id,
            'event_title' => $event->title_ar,
            'total_issued' => $totalIssued,
            'total_attended' => $totalAttended,
            'remaining_to_arrive' => $remaining,
            'attendance_rate' => $attendanceRate,
            'recent_scans' => $recentCheckins->map(function ($ch) {
                return [
                    'id' => $ch->id,
                    'ticket_code' => $ch->ticket?->ticket_code,
                    'attendee_name' => $ch->ticket?->attendee_name,
                    'tier_name' => $ch->ticket?->ticketTier?->name_ar,
                    'scanned_at' => $ch->scanned_at?->toISOString(),
                    'scanner_name' => $ch->scanner?->name,
                ];
            }),
        ];
    }

    public function getGatekeeperHistory(?User $user, int $limit = 20): Collection
    {
        return TicketCheckin::with(['ticket.booking.event', 'ticket.ticketTier'])
            ->where('scanned_by', $user?->id)
            ->latest('scanned_at')
            ->limit($limit)
            ->get();
    }
}
