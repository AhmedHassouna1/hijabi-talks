<?php

namespace App\Models;

use App\Enums\ContactMessageStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'email',
        'phone',
        'subject',
        'message',
        'status',
        'ip_address',
        'admin_notes',
    ];

    protected $casts = [
        'status' => ContactMessageStatus::class,
    ];

    /**
     * Scope unread messages.
     */
    public function scopeUnread(Builder $query): Builder
    {
        return $query->where('status', ContactMessageStatus::Unread->value);
    }

    /**
     * Scope by status.
     */
    public function scopeByStatus(Builder $query, string $status): Builder
    {
        return $query->where('status', $status);
    }
}
