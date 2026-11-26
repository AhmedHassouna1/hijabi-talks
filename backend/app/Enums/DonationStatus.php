<?php

namespace App\Enums;

enum DonationStatus: string
{
    case PENDING = 'pending';
    case COMPLETED = 'completed';
    case FAILED = 'failed';
    case REFUNDED = 'refunded';

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::PENDING => $locale === 'ar' ? 'قيد المعالجة' : 'Pending',
            self::COMPLETED => $locale === 'ar' ? 'مكتمل' : 'Completed',
            self::FAILED => $locale === 'ar' ? 'فشلت العملية' : 'Failed',
            self::REFUNDED => $locale === 'ar' ? 'مسترجع' : 'Refunded',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'warning',
            self::COMPLETED => 'success',
            self::FAILED => 'error',
            self::REFUNDED => 'neutral',
        };
    }
}
