<?php

namespace App\Models;

use App\Enums\BookingStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class TicketTier extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'name_ar',
        'name_en',
        'description_ar',
        'description_en',
        'price',
        'capacity',
        'max_per_order',
        'sales_start_date',
        'sales_end_date',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'capacity' => 'integer',
        'max_per_order' => 'integer',
        'sales_start_date' => 'datetime',
        'sales_end_date' => 'datetime',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Associated event relationship.
     */
    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Booking items associated with this tier.
     */
    public function bookingItems(): HasMany
    {
        return $this->hasMany(BookingItem::class);
    }

    /**
     * Issued tickets for this tier.
     */
    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    /**
     * Calculate number of reserved/booked seats (confirmed or pending non-expired).
     */
    public function getReservedCountAttribute(): int
    {
        return (int) $this->bookingItems()
            ->whereHas('booking', function ($q) {
                $q->where('status', BookingStatus::CONFIRMED->value)
                    ->orWhere(function ($sub) {
                        $sub->where('status', BookingStatus::PENDING->value)
                            ->where('expires_at', '>', now());
                    });
            })
            ->sum('quantity');
    }

    /**
     * Calculate remaining capacity.
     */
    public function getRemainingCapacityAttribute(): int
    {
        return max(0, $this->capacity - $this->reserved_count);
    }

    /**
     * Determine if tier is completely sold out.
     */
    public function getIsSoldOutAttribute(): bool
    {
        return $this->remaining_capacity <= 0;
    }

    /**
     * Check if sales are currently open.
     */
    public function getIsSaleOpenAttribute(): bool
    {
        if (! $this->is_active || $this->is_sold_out) {
            return false;
        }

        $now = now();
        if ($this->sales_start_date && $now->lt($this->sales_start_date)) {
            return false;
        }

        if ($this->sales_end_date && $now->gt($this->sales_end_date)) {
            return false;
        }

        return true;
    }
}
