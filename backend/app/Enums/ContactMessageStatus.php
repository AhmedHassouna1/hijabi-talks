<?php

namespace App\Enums;

enum ContactMessageStatus: string
{
    case Unread = 'unread';
    case Read = 'read';
    case Replied = 'replied';
    case Archived = 'archived';

    /**
     * Get human-readable label in Arabic.
     */
    public function labelAr(): string
    {
        return match ($this) {
            self::Unread => 'غير مقروءة',
            self::Read => 'تمت القراءة',
            self::Replied => 'تم الرد',
            self::Archived => 'مؤرشفة',
        };
    }

    /**
     * Get human-readable label in English.
     */
    public function labelEn(): string
    {
        return match ($this) {
            self::Unread => 'Unread',
            self::Read => 'Read',
            self::Replied => 'Replied',
            self::Archived => 'Archived',
        };
    }

    /**
     * Get all values.
     *
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
