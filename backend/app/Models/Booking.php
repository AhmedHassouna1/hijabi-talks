<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_number',
        'event_id',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'total_quantity',
        'total_amount',
        'currency',
        'status',
        'is_complimentary',
        'granted_by',
        'expires_at',
        'notes',
    ];

    protected $casts = [
        'status' => BookingStatus::class,
        'is_complimentary' => 'boolean',
        'expires_at' => 'datetime',
        'total_quantity' => 'integer',
        'total_amount' => 'decimal:2',
    ];

    protected static function boot(): void
    {
        parent::boot();

        static::creating(function (Booking $booking) {
            if (empty($booking->booking_number)) {
                $prefix = 'HT-BK-' . date('Ymd');
                $random = strtoupper(Str::random(5));
                $number = "{$prefix}-{$random}";

                while (static::where('booking_number', $number)->exists()) {
                    $random = strtoupper(Str::random(5));
                    $number = "{$prefix}-{$random}";
                }

                $booking->booking_number = $number;
            }
        });
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function grantedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'granted_by');
    }

    public function items(): HasMany
    {
        return $this->hasMany(BookingItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    public function getIsExpiredAttribute(): bool
    {
        return $this->status === BookingStatus::PENDING
            && $this->expires_at
            && now()->gt($this->expires_at);
    }

    public function canBeCancelled(): bool
    {
        return in_array($this->status, [BookingStatus::PENDING, BookingStatus::CONFIRMED]);
    }
}
