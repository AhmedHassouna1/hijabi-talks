<?php

namespace App\Enums;

enum EventCategory: string
{
    case Conference = 'conference';
    case Workshop = 'workshop';
    case Seminar = 'seminar';
    case Meetup = 'meetup';

    public function labelAr(): string
    {
        return match ($this) {
            self::Conference => 'مؤتمر سنوي',
            self::Workshop => 'ورشة عمل تدريبية',
            self::Seminar => 'ندوة حوارية',
            self::Meetup => 'ملتقى تفاعلي',
        };
    }

    public function labelEn(): string
    {
        return match ($this) {
            self::Conference => 'Annual Conference',
            self::Workshop => 'Training Workshop',
            self::Seminar => 'Discussion Seminar',
            self::Meetup => 'Interactive Meetup',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
