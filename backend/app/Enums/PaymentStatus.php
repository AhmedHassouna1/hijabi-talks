<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case PENDING = 'pending';
    case SUCCEEDED = 'succeeded';
    case FAILED = 'failed';
    case REFUNDED = 'refunded';

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::PENDING => $locale === 'ar' ? 'قيد المعالجة' : 'Processing',
            self::SUCCEEDED => $locale === 'ar' ? 'مدفوع بنجاح' : 'Succeeded',
            self::FAILED => $locale === 'ar' ? 'فشلت العملية' : 'Failed',
            self::REFUNDED => $locale === 'ar' ? 'مسترجع' : 'Refunded',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'warning',
            self::SUCCEEDED => 'success',
            self::FAILED => 'error',
            self::REFUNDED => 'neutral',
        };
    }
}
