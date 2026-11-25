<?php

namespace App\Enums;

enum TicketStatus: string
{
    case VALID = 'valid';
    case USED = 'used';
    case CANCELLED = 'cancelled';
    case REFUNDED = 'refunded';

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::VALID => $locale === 'ar' ? 'صالحة للاستخدام' : 'Valid',
            self::USED => $locale === 'ar' ? 'مستخدمة' : 'Used',
            self::CANCELLED => $locale === 'ar' ? 'ملغاة' : 'Cancelled',
            self::REFUNDED => $locale === 'ar' ? 'مسترجعة' : 'Refunded',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::VALID => 'success',
            self::USED => 'info',
            self::CANCELLED => 'error',
            self::REFUNDED => 'neutral',
        };
    }
}
