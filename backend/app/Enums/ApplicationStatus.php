<?php

namespace App\Enums;

enum ApplicationStatus: string
{
    case PENDING = 'pending';
    case UNDER_REVIEW = 'under_review';
    case ACCEPTED = 'accepted';
    case REJECTED = 'rejected';
    case PROMOTED = 'promoted';

    public function label(string $locale = 'ar'): string
    {
        return match ($this) {
            self::PENDING => $locale === 'ar' ? 'جديد / قيد الانتظار' : 'Pending',
            self::UNDER_REVIEW => $locale === 'ar' ? 'قيد المراجعة' : 'Under Review',
            self::ACCEPTED => $locale === 'ar' ? 'مقبول' : 'Accepted',
            self::REJECTED => $locale === 'ar' ? 'مرفوض' : 'Rejected',
            self::PROMOTED => $locale === 'ar' ? 'تمت الترقية للفريق' : 'Promoted to Team',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING => 'warning',
            self::UNDER_REVIEW => 'info',
            self::ACCEPTED => 'success',
            self::REJECTED => 'error',
            self::PROMOTED => 'success',
        };
    }
}
