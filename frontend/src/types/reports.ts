export interface ReportsKpis {
  total_events: number
  published_events: number
  tickets_sold: number
  tickets_checked_in: number
  attendance_rate: number
  ticket_revenue: number
  donation_revenue: number
  total_revenue: number
  donations_count: number
  total_tasks: number
  completed_tasks: number
  task_completion_rate: number
}

export interface RevenueSeriesPoint {
  month: string
  label: string
  ticket_revenue: number
  donation_revenue: number
}

export interface EventPerformanceRow {
  id: number
  title_ar: string
  title_en: string
  status: string
  start_date: string | null
  capacity: number
  tickets_sold: number
  checked_in: number
  occupancy_rate: number
  attendance_rate: number
  revenue: number
  tasks_total: number
  tasks_completed: number
  task_completion_rate: number
}

export interface ReportsOverview {
  kpis: ReportsKpis
  revenue_series: RevenueSeriesPoint[]
  events_performance: EventPerformanceRow[]
  tasks_breakdown: Record<string, number>
  recruitment_summary: {
    total: number
    pending: number
    accepted: number
    promoted: number
  }
}

export type ReportExportType = 'events' | 'payments' | 'donations' | 'tasks'
