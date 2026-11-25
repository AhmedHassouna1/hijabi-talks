<?php

namespace App\Models;

use App\Enums\TicketStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'booking_item_id',
        'ticket_tier_id',
        'ticket_code',
        'attendee_name',
        'attendee_email',
        'status',
        'security_hash',
        'used_at',
        'checked_in_by',
    ];

    protected $casts = [
        'status' => TicketStatus::class,
        'used_at' => 'datetime',
    ];

    /**
     * Boot logic: auto-generate unique ticket code and security hash if not provided.
     */
    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Ticket $ticket) {
            if (empty($ticket->ticket_code)) {
                $prefix = 'HT-TCK-' . date('Ymd');
                $random = strtoupper(Str::random(6));
                $code = "{$prefix}-{$random}";

                while (static::where('ticket_code', $code)->exists()) {
                    $random = strtoupper(Str::random(6));
                    $code = "{$prefix}-{$random}";
                }

                $ticket->ticket_code = $code;
            }

            if (empty($ticket->security_hash)) {
                $ticket->security_hash = hash('sha256', $ticket->ticket_code . '|' . microtime(true) . '|' . Str::random(16));
            }
        });
    }

    /**
     * Parent booking relationship.
     */
    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * Parent booking item relationship.
     */
    public function bookingItem(): BelongsTo
    {
        return $this->belongsTo(BookingItem::class);
    }

    /**
     * Associated ticket tier.
     */
    public function ticketTier(): BelongsTo
    {
        return $this->belongsTo(TicketTier::class);
    }

    /**
     * Check if ticket is currently valid for gate entry.
     */
    public function isValid(): bool
    {
        return $this->status === TicketStatus::VALID;
    }

    /**
     * User who checked in this ticket.
     */
    public function checkedInBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'checked_in_by');
    }

    /**
     * Check-in scan audit history.
     */
    public function checkins(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(TicketCheckin::class);
    }
}
