<?php

namespace App\Enums;

enum SettingGroup: string
{
    case General = 'general';
    case Hero = 'hero';
    case About = 'about';
    case Stats = 'stats';
    case Contact = 'contact';
    case Social = 'social';

    /**
     * Get human-readable label in Arabic.
     */
    public function labelAr(): string
    {
        return match ($this) {
            self::General => 'عام',
            self::Hero => 'الواجهة الرئيسية (Hero)',
            self::About => 'نبذة من نحن',
            self::Stats => 'إحصائيات الأثر',
            self::Contact => 'بيانات التواصل',
            self::Social => 'وسائل التواصل الاجتماعي',
        };
    }

    /**
     * Get human-readable label in English.
     */
    public function labelEn(): string
    {
        return match ($this) {
            self::General => 'General',
            self::Hero => 'Hero Section',
            self::About => 'About Us',
            self::Stats => 'Impact Stats',
            self::Contact => 'Contact Info',
            self::Social => 'Social Channels',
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
