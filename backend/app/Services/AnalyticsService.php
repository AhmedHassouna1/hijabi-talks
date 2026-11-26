<?php

namespace App\Services;

use App\Enums\ApplicationStatus;
use App\Enums\BookingStatus;
use App\Enums\DonationStatus;
use App\Enums\EventStatus;
use App\Enums\PaymentStatus;
use App\Enums\TaskStatus;
use App\Enums\TicketStatus;
use App\Models\Booking;
use App\Models\Donation;
use App\Models\Event;
use App\Models\Payment;
use App\Models\RecruitmentApplication;
use App\Models\Task;
use App\Models\Ticket;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;

class AnalyticsService
{

    public function getOverview(?string $dateFrom = null, ?string $dateTo = null): array
    {
        $from = $dateFrom ? Carbon::parse($dateFrom)->startOfDay() : null;
        $to = $dateTo ? Carbon::parse($dateTo)->endOfDay() : null;

        return [
            'kpis' => $this->getKpis($from, $to),
            'revenue_series' => $this->getRevenueSeries($from, $to),
            'events_performance' => $this->getEventsPerformance($from, $to),
            'tasks_breakdown' => $this->getTasksBreakdown($from, $to),
            'recruitment_summary' => $this->getRecruitmentSummary($from, $to),
        ];
    }

    protected function getKpis(?Carbon $from, ?Carbon $to): array
    {
        $paymentsQuery = Payment::where('status', PaymentStatus::SUCCEEDED->value);
        $this->applyDateRange($paymentsQuery, 'created_at', $from, $to);

        $donationsQuery = Donation::where('status', DonationStatus::COMPLETED->value);
        $this->applyDateRange($donationsQuery, 'completed_at', $from, $to);

        $ticketsBase = Ticket::whereIn('status', [TicketStatus::VALID->value, TicketStatus::USED->value]);
        $this->applyDateRange($ticketsBase, 'created_at', $from, $to);

        $totalTickets = (clone $ticketsBase)->count();
        $checkedInTickets = (clone $ticketsBase)->where('status', TicketStatus::USED->value)->count();
        $attendanceRate = $totalTickets > 0 ? round(($checkedInTickets / $totalTickets) * 100, 1) : 0.0;

        $tasksQuery = Task::query();
        $this->applyDateRange($tasksQuery, 'created_at', $from, $to);
        $totalTasks = (clone $tasksQuery)->count();
        $completedTasks = (clone $tasksQuery)->where('status', TaskStatus::Completed->value)->count();
        $taskCompletionRate = $totalTasks > 0 ? round(($completedTasks / $totalTasks) * 100, 1) : 0.0;

        $ticketRevenue = (float) $paymentsQuery->sum('amount');
        $donationRevenue = (float) $donationsQuery->sum('amount');

        return [
            'total_events' => Event::count(),
            'published_events' => Event::where('status', EventStatus::Published->value)->count(),
            'tickets_sold' => $totalTickets,
            'tickets_checked_in' => $checkedInTickets,
            'attendance_rate' => $attendanceRate,
            'ticket_revenue' => round($ticketRevenue, 2),
            'donation_revenue' => round($donationRevenue, 2),
            'total_revenue' => round($ticketRevenue + $donationRevenue, 2),
            'donations_count' => (clone $donationsQuery)->count(),
            'total_tasks' => $totalTasks,
            'completed_tasks' => $completedTasks,
            'task_completion_rate' => $taskCompletionRate,
        ];
    }

    protected function getRevenueSeries(?Carbon $from, ?Carbon $to): array
    {
        $end = $to ? $to->copy()->endOfMonth() : now()->endOfMonth();
        $start = $from ? $from->copy()->startOfMonth() : $end->copy()->subMonths(5)->startOfMonth();

        if ($start->diffInMonths($end) > 11) {
            $start = $end->copy()->subMonths(11)->startOfMonth();
        }

        $payments = Payment::where('status', PaymentStatus::SUCCEEDED->value)
            ->whereBetween('created_at', [$start, $end])
            ->get(['amount', 'created_at']);

        $donations = Donation::where('status', DonationStatus::COMPLETED->value)
            ->whereBetween('completed_at', [$start, $end])
            ->get(['amount', 'completed_at']);

        $series = [];
        $cursor = $start->copy();

        while ($cursor <= $end) {
            $monthKey = $cursor->format('Y-m');
            $ticketSum = $payments
                ->filter(fn ($p) => $p->created_at?->format('Y-m') === $monthKey)
                ->sum('amount');
            $donationSum = $donations
                ->filter(fn ($d) => $d->completed_at?->format('Y-m') === $monthKey)
                ->sum('amount');

            $series[] = [
                'month' => $monthKey,
                'label' => $cursor->format('M Y'),
                'ticket_revenue' => round((float) $ticketSum, 2),
                'donation_revenue' => round((float) $donationSum, 2),
            ];

            $cursor->addMonth();
        }

        return $series;
    }

    protected function getEventsPerformance(?Carbon $from, ?Carbon $to): array
    {
        $events = Event::with(['ticketTiers', 'tasks'])
            ->latest('start_date')
            ->limit(15)
            ->get();

        if ($events->isEmpty()) {
            return [];
        }

        $eventIds = $events->pluck('id');

        $bookingsQuery = Booking::whereIn('event_id', $eventIds)
            ->where('status', BookingStatus::CONFIRMED->value)
            ->with(['tickets', 'payments']);

        $this->applyDateRange($bookingsQuery, 'created_at', $from, $to);
        $bookingsByEvent = $bookingsQuery->get()->groupBy('event_id');

        return $events->map(function (Event $event) use ($bookingsByEvent) {
            $eventBookings = $bookingsByEvent->get($event->id, collect());

            $tickets = $eventBookings->flatMap->tickets;
            $soldCount = $tickets->whereIn('status', [TicketStatus::VALID, TicketStatus::USED])->count();
            $checkedInCount = $tickets->where('status', TicketStatus::USED)->count();

            $revenue = $eventBookings
                ->flatMap->payments
                ->where('status', PaymentStatus::SUCCEEDED)
                ->sum('amount');

            $totalTasks = $event->tasks->count();
            $doneTasks = $event->tasks->where('status', TaskStatus::Completed)->count();

            $capacity = (int) $event->capacity;
            $occupancyRate = $capacity > 0 ? min(100, round(($soldCount / $capacity) * 100, 1)) : 0.0;
            $attendanceRate = $soldCount > 0 ? round(($checkedInCount / $soldCount) * 100, 1) : 0.0;
            $taskRate = $totalTasks > 0 ? round(($doneTasks / $totalTasks) * 100, 1) : 0.0;

            return [
                'id' => $event->id,
                'title_ar' => $event->title_ar,
                'title_en' => $event->title_en,
                'status' => $event->status?->value,
                'start_date' => $event->start_date?->toIso8601String(),
                'capacity' => $capacity,
                'tickets_sold' => $soldCount,
                'checked_in' => $checkedInCount,
                'occupancy_rate' => $occupancyRate,
                'attendance_rate' => $attendanceRate,
                'revenue' => round((float) $revenue, 2),
                'tasks_total' => $totalTasks,
                'tasks_completed' => $doneTasks,
                'task_completion_rate' => $taskRate,
            ];
        })->values()->all();
    }

    protected function getTasksBreakdown(?Carbon $from, ?Carbon $to): array
    {
        $query = Task::query();
        $this->applyDateRange($query, 'created_at', $from, $to);
        $tasks = $query->get(['status']);

        $counts = [];
        foreach (TaskStatus::cases() as $case) {
            $counts[$case->value] = $tasks->where('status', $case)->count();
        }

        return $counts;
    }

    protected function getRecruitmentSummary(?Carbon $from, ?Carbon $to): array
    {
        $query = RecruitmentApplication::query();
        $this->applyDateRange($query, 'created_at', $from, $to);
        $apps = $query->get(['status']);

        return [
            'total' => $apps->count(),
            'pending' => $apps->where('status', ApplicationStatus::PENDING)->count(),
            'accepted' => $apps->where('status', ApplicationStatus::ACCEPTED)->count(),
            'promoted' => $apps->where('status', ApplicationStatus::PROMOTED)->count(),
        ];
    }

    protected function applyDateRange(Builder $query, string $column, ?Carbon $from, ?Carbon $to): void
    {
        if ($from) {
            $query->where($column, '>=', $from);
        }
        if ($to) {
            $query->where($column, '<=', $to);
        }
    }
}
