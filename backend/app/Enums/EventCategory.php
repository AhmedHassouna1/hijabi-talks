<?php

namespace App\Enums;

enum EventCategory: string
{
    case Conference = 'conference';
    case Workshop = 'workshop';
    case Seminar = 'seminar';
    case Meetup = 'meetup';

    /**
     * Human-readable label in Arabic.
     */
    public function labelAr(): string
    {
        return match ($this) {
            self::Conference => 'مؤتمر سنوي',
            self::Workshop => 'ورشة عمل تدريبية',
            self::Seminar => 'ندوة حوارية',
            self::Meetup => 'ملتقى تفاعلي',
        };
    }

    /**
     * Human-readable label in English.
     */
    public function labelEn(): string
    {
        return match ($this) {
            self::Conference => 'Annual Conference',
            self::Workshop => 'Training Workshop',
            self::Seminar => 'Discussion Seminar',
            self::Meetup => 'Interactive Meetup',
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
