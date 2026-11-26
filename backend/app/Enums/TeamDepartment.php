<?php

namespace App\Enums;

enum TeamDepartment: string
{
    case Operations = 'operations';
    case Media = 'media';
    case Reception = 'reception';
    case Marketing = 'marketing';
    case Logistics = 'logistics';

    public function labelAr(): string
    {
        return match ($this) {
            self::Operations => 'العمليات والتنظيم الميداني',
            self::Media => 'الإعلام والتوثيق',
            self::Reception => 'الاستقبال وإدارة البوابات',
            self::Marketing => 'التسويق والشراكات',
            self::Logistics => 'الدعم اللوجستي والخدمات',
        };
    }

    public function labelEn(): string
    {
        return match ($this) {
            self::Operations => 'Operations & Event Flow',
            self::Media => 'Media & Documentation',
            self::Reception => 'Reception & Gate Check-in',
            self::Marketing => 'Marketing & Partnerships',
            self::Logistics => 'Logistics & Venue Support',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Operations => 'indigo',
            self::Media => 'purple',
            self::Reception => 'emerald',
            self::Marketing => 'rose',
            self::Logistics => 'amber',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
