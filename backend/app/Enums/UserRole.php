<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case TeamMember = 'team_member';
    case Visitor = 'visitor';

    /**
     * Get human-readable label in Arabic.
     */
    public function labelAr(): string
    {
        return match ($this) {
            self::Admin => 'مدير النظام',
            self::TeamMember => 'عضو فريق العمل',
            self::Visitor => 'زائر / مشترٍ',
        };
    }

    /**
     * Get human-readable label in English.
     */
    public function labelEn(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::TeamMember => 'Team Member',
            self::Visitor => 'Visitor / Buyer',
        };
    }

    /**
     * Get all role string values.
     *
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
