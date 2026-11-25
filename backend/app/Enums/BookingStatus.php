<?php

namespace App\Enums;

enum BookingStatus: string
{
    case PENDING = 'pending';
    case CONFIRMED = 'confirmed';
    case CANCELLED = 'cancelled';
    case EXPIRED = 'expired';

    /**
     * Get human-readable label in Arabic or English.
     */
    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::PENDING => $locale === 'ar' ? 'قيد الانتظار' : 'Pending',
            self::CONFIRMED => $locale === 'ar' ? 'مؤكد' : 'Confirmed',
            self::CANCELLED => $locale === 'ar' ? 'ملغي' : 'Cancelled',
            self::EXPIRED => $locale === 'ar' ? 'منتهي الصلاحية' : 'Expired',
        };
    }

    /**
     * Get badge color class for UI.
     */
    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'warning',
            self::CONFIRMED => 'success',
            self::CANCELLED => 'danger',
            self::EXPIRED => 'secondary',
        };
    }
}
