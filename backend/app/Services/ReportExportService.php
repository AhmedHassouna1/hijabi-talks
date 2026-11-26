<?php

namespace App\Services;

use App\Models\Donation;
use App\Models\Payment;
use App\Models\Task;
use Carbon\Carbon;

class ReportExportService
{
    public function __construct(protected AnalyticsService $analyticsService)
    {
    }

    public function generateCsv(string $type, ?string $dateFrom = null, ?string $dateTo = null): string
    {
        $handle = fopen('php://temp', 'r+');

        fwrite($handle, "\xEF\xBB\xBF");

        $from = $dateFrom ? Carbon::parse($dateFrom)->startOfDay() : null;
        $to = $dateTo ? Carbon::parse($dateTo)->endOfDay() : null;

        match ($type) {
            'events' => $this->writeEventsCsv($handle, $dateFrom, $dateTo),
            'payments' => $this->writePaymentsCsv($handle, $from, $to),
            'donations' => $this->writeDonationsCsv($handle, $from, $to),
            'tasks' => $this->writeTasksCsv($handle, $from, $to),
        };

        rewind($handle);
        $csv = stream_get_contents($handle);
        fclose($handle);

        return (string) $csv;
    }

    protected function writeEventsCsv($handle, ?string $dateFrom, ?string $dateTo): void
    {
        fputcsv($handle, [
            'ID',
            'Title (AR)',
            'Title (EN)',
            'Status',
            'Capacity',
            'Tickets Sold',
            'Checked In',
            'Occupancy (%)',
            'Attendance (%)',
            'Revenue (USD)',
            'Tasks Completed',
            'Tasks Total',
        ]);

        $overview = $this->analyticsService->getOverview($dateFrom, $dateTo);
        foreach ($overview['events_performance'] as $row) {
            fputcsv($handle, [
                $row['id'],
                $this->sanitizeCsvCell($row['title_ar']),
                $this->sanitizeCsvCell($row['title_en']),
                $row['status'],
                $row['capacity'],
                $row['tickets_sold'],
                $row['checked_in'],
                $row['occupancy_rate'],
                $row['attendance_rate'],
                $row['revenue'],
                $row['tasks_completed'],
                $row['tasks_total'],
            ]);
        }
    }

    protected function writePaymentsCsv($handle, ?Carbon $from, ?Carbon $to): void
    {
        fputcsv($handle, [
            'ID',
            'Booking Number',
            'Customer Name',
            'Customer Email',
            'Amount',
            'Currency',
            'Status',
            'Stripe Session',
            'Created At',
        ]);

        $query = Payment::with('booking')->latest();
        if ($from) {
            $query->where('created_at', '>=', $from);
        }
        if ($to) {
            $query->where('created_at', '<=', $to);
        }

        foreach ($query->get() as $payment) {
            fputcsv($handle, [
                $payment->id,
                $this->sanitizeCsvCell($payment->booking?->booking_number ?? ''),
                $this->sanitizeCsvCell($payment->booking?->customer_name ?? ''),
                $this->sanitizeCsvCell($payment->booking?->customer_email ?? ''),
                $payment->amount,
                $payment->currency,
                $payment->status?->value ?? $payment->status,
                $this->sanitizeCsvCell($payment->stripe_session_id ?? ''),
                $payment->created_at?->toIso8601String(),
            ]);
        }
    }

    protected function writeDonationsCsv($handle, ?Carbon $from, ?Carbon $to): void
    {
        fputcsv($handle, [
            'Donation Number',
            'Donor Name',
            'Donor Email',
            'Anonymous',
            'Amount',
            'Currency',
            'Status',
            'Completed At',
        ]);

        $query = Donation::latest();
        if ($from) {
            $query->where('created_at', '>=', $from);
        }
        if ($to) {
            $query->where('created_at', '<=', $to);
        }

        foreach ($query->get() as $donation) {
            fputcsv($handle, [
                $this->sanitizeCsvCell($donation->donation_number),
                $this->sanitizeCsvCell($donation->donor_name),
                $this->sanitizeCsvCell($donation->donor_email),
                $donation->is_anonymous ? 'Yes' : 'No',
                $donation->amount,
                $donation->currency,
                $donation->status?->value ?? $donation->status,
                $donation->completed_at?->toIso8601String() ?? '',
            ]);
        }
    }

    protected function writeTasksCsv($handle, ?Carbon $from, ?Carbon $to): void
    {
        fputcsv($handle, [
            'ID',
            'Title',
            'Event',
            'Priority',
            'Status',
            'Due Date',
            'Completed At',
        ]);

        $query = Task::with('event')->latest();
        if ($from) {
            $query->where('created_at', '>=', $from);
        }
        if ($to) {
            $query->where('created_at', '<=', $to);
        }

        foreach ($query->get() as $task) {
            fputcsv($handle, [
                $task->id,
                $this->sanitizeCsvCell($task->title ?? ''),
                $this->sanitizeCsvCell($task->event?->title_en ?? $task->event?->title_ar ?? ''),
                $task->priority?->value ?? $task->priority,
                $task->status?->value ?? $task->status,
                $task->due_date?->toDateString() ?? '',
                $task->completed_at?->toIso8601String() ?? '',
            ]);
        }
    }

    protected function sanitizeCsvCell(string $value): string
    {
        if ($value !== '' && in_array($value[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $value;
        }

        return $value;
    }
}
