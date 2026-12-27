<?php

namespace App\Models;

use App\Enums\DonationStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Donation extends Model
{
    use HasFactory;

    protected $fillable = [
        'donation_number',
        'donor_name',
        'donor_email',
        'donor_phone',
        'is_anonymous',
        'message',
        'amount',
        'currency',
        'payment_method',
        'provider',
        'status',
        'stripe_session_id',
        'stripe_payment_intent_id',
        'external_transaction_id',
        'idempotency_key',
        'payload',
        'receipt_sent_at',
        'receipt_provider',
        'completed_at',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'amount' => 'decimal:2',
        'status' => DonationStatus::class,
        'payload' => 'array',
        'receipt_sent_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', DonationStatus::COMPLETED->value);
    }

    public function isCompleted(): bool
    {
        return $this->status === DonationStatus::COMPLETED;
    }
}
