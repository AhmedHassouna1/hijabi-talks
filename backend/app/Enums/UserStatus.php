<?php

namespace App\Enums;

enum UserStatus: string
{
    case Active = 'active';
    case Suspended = 'suspended';

    public function labelAr(): string
    {
        return match ($this) {
            self::Active => 'نشط',
            self::Suspended => 'معلق',
        };
    }

    public function labelEn(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Suspended => 'Suspended',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
