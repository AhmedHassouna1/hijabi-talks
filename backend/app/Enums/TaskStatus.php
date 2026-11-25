<?php

namespace App\Enums;

enum TaskStatus: string
{
    case Todo = 'todo';
    case InProgress = 'in_progress';
    case InReview = 'in_review';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /**
     * Get Arabic label.
     */
    public function labelAr(): string
    {
        return match ($this) {
            self::Todo => 'قيد الانتظار',
            self::InProgress => 'قيد التنفيذ',
            self::InReview => 'قيد المراجعة',
            self::Completed => 'مكتملة',
            self::Cancelled => 'ملغاة',
        };
    }

    /**
     * Get English label.
     */
    public function labelEn(): string
    {
        return match ($this) {
            self::Todo => 'To Do',
            self::InProgress => 'In Progress',
            self::InReview => 'In Review',
            self::Completed => 'Completed',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * Get badge color style.
     */
    public function color(): string
    {
        return match ($this) {
            self::Todo => 'neutral',
            self::InProgress => 'info',
            self::InReview => 'warning',
            self::Completed => 'success',
            self::Cancelled => 'error',
        };
    }

    /**
     * All values.
     *
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
