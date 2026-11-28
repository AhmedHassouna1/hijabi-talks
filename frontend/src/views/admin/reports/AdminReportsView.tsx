import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart3,
  DollarSign,
  Ticket,
  QrCode,
  HeartHandshake,
  CheckSquare,
  Calendar,
  Download,
  Printer,
  Filter,
  RotateCcw,
  UserPlus,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { reportsService } from '../../../api/reports'
import type { ReportExportType, ReportsOverview } from '../../../types/reports'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Skeleton } from '../../../components/common/Skeleton'
import { Alert } from '../../../components/common/Alert'
import { useToast } from '../../../components/common/Toast'

export const AdminReportsView: React.FC = () => {
  const { t, language } = useLanguage()
  const isAr = language === 'ar'
  const toast = useToast()

  const [overview, setOverview] = useState<ReportsOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState<ReportExportType | null>(null)

  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const fetchOverview = useCallback(async (from?: string, to?: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await reportsService.getOverview({
        date_from: from || undefined,
        date_to: to || undefined,
      })
      setOverview(data)
    } catch (err: any) {
      setError(err.response?.data?.message || t('states.error'))
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    fetchOverview()
  }, [fetchOverview])

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault()
    fetchOverview(dateFrom, dateTo)
  }

  const handleReset = () => {
    setDateFrom('')
    setDateTo('')
    fetchOverview('', '')
  }

  const handleExport = async (type: ReportExportType) => {
    setExporting(type)
    try {
      await reportsService.exportCsv(type, {
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      })
      toast.success(t('reports.export_success'))
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setExporting(null)
    }
  }

  const maxMonthlyRevenue = overview
    ? Math.max(
        10,
        ...overview.revenue_series.map((p) => Math.max(p.ticket_revenue, p.donation_revenue))
      )
    : 100

  const taskStatusLabels: Record<string, { ar: string; en: string; color: string }> = {
    todo: { ar: 'قيد الانتظار', en: 'To Do', color: 'bg-slate-400' },
    in_progress: { ar: 'قيد التنفيذ', en: 'In Progress', color: 'bg-brand-500' },
    in_review: { ar: 'قيد المراجعة', en: 'In Review', color: 'bg-amber-500' },
    completed: { ar: 'مكتملة', en: 'Completed', color: 'bg-emerald-500' },
    cancelled: { ar: 'ملغاة', en: 'Cancelled', color: 'bg-brand-400' },
  }

  const totalBreakdownTasks = overview
    ? Math.max(1, Object.values(overview.tasks_breakdown).reduce((a, b) => a + b, 0))
    : 1

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-brand-700" />
            <span>{t('reports.title')}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('reports.subtitle')}</p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          className="print:hidden self-start sm:self-auto"
        >
          <Printer className="w-4 h-4 me-1.5" />
          <span>{t('reports.print_report')}</span>
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4 print:hidden">
        <form onSubmit={handleApplyFilter} className="flex flex-wrap items-end gap-3">
          <div className="w-40">
            <Input
              type="date"
              label={t('reports.date_from')}
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          <div className="w-40">
            <Input
              type="date"
              label={t('reports.date_to')}
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
          <Button type="submit" variant="primary" size="sm">
            <Filter className="w-4 h-4 me-1.5" />
            <span>{t('reports.apply_filter')}</span>
          </Button>
          {(dateFrom || dateTo) && (
            <Button type="button" variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 me-1.5" />
              <span>{t('reports.reset_filter')}</span>
            </Button>
          )}
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 me-1">
            {t('reports.export_label')}
          </span>
          {(
            [
              { type: 'events', label: t('reports.export_events') },
              { type: 'payments', label: t('reports.export_payments') },
              { type: 'donations', label: t('reports.export_donations') },
              { type: 'tasks', label: t('reports.export_tasks') },
            ] as { type: ReportExportType; label: string }[]
          ).map((item) => (
            <Button
              key={item.type}
              variant="outline"
              size="sm"
              disabled={exporting === item.type}
              onClick={() => handleExport(item.type)}
            >
              <Download className="w-3.5 h-3.5 me-1.5" />
              <span>{item.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {error && (
        <Alert variant="error" title={t('states.error')}>
          {error}
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {loading && !overview ? (
          [1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          overview && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_total_revenue')}</span>
                  <DollarSign className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  ${overview.kpis.total_revenue.toLocaleString()}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_tickets_sold')}</span>
                  <Ticket className="w-4 h-4 text-brand-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  {overview.kpis.tickets_sold}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_attendance_rate')}</span>
                  <QrCode className="w-4 h-4 text-brand-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  {overview.kpis.attendance_rate}%
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {overview.kpis.tickets_checked_in} / {overview.kpis.tickets_sold}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_donations')}</span>
                  <HeartHandshake className="w-4 h-4 text-lavender-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  ${overview.kpis.donation_revenue.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {overview.kpis.donations_count}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_tasks_rate')}</span>
                  <CheckSquare className="w-4 h-4 text-amber-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  {overview.kpis.task_completion_rate}%
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {overview.kpis.completed_tasks} / {overview.kpis.total_tasks}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span>{t('reports.kpi_events')}</span>
                  <Calendar className="w-4 h-4 text-sky-600" />
                </div>
                <div className="text-xl font-extrabold text-slate-900">
                  {overview.kpis.published_events} / {overview.kpis.total_events}
                </div>
              </motion.div>
            </>
          )
        )}
      </div>

      {overview && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <h2 className="text-sm font-bold text-slate-900">
                {t('reports.revenue_chart_title')}
              </h2>
              <div className="flex items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-brand-700" />
                  {t('reports.ticket_revenue')}
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  {t('reports.donation_revenue')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-6 gap-3 items-end h-52 pt-4 border-b border-slate-100">
              {overview.revenue_series.slice(-6).map((point) => {
                const ticketHeight = Math.max(
                  4,
                  Math.round((point.ticket_revenue / maxMonthlyRevenue) * 100)
                )
                const donationHeight = Math.max(
                  4,
                  Math.round((point.donation_revenue / maxMonthlyRevenue) * 100)
                )
                return (
                  <div key={point.month} className="flex flex-col items-center h-full justify-end">
                    <div className="flex items-end gap-1.5 w-full justify-center h-40">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${ticketHeight}%` }}
                        transition={{ duration: 0.5 }}
                        title={`${t('reports.ticket_revenue')}: $${point.ticket_revenue}`}
                        className="w-4 sm:w-5 rounded-t-md bg-brand-700"
                      />
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${donationHeight}%` }}
                        transition={{ duration: 0.5, delay: 0.08 }}
                        title={`${t('reports.donation_revenue')}: $${point.donation_revenue}`}
                        className="w-4 sm:w-5 rounded-t-md bg-emerald-500"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 mt-2 font-medium">
                      {point.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-sm font-bold text-slate-900 mb-4">
                {t('reports.tasks_chart_title')}
              </h2>
              <div className="space-y-3">
                {Object.entries(overview.tasks_breakdown).map(([statusKey, count]) => {
                  const meta = taskStatusLabels[statusKey] || {
                    ar: statusKey,
                    en: statusKey,
                    color: 'bg-slate-400',
                  }
                  const pct = Math.round((count / totalBreakdownTasks) * 100)
                  return (
                    <div key={statusKey} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-700">
                          {isAr ? meta.ar : meta.en}
                        </span>
                        <span className="text-slate-500">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.5 }}
                          className={`h-full rounded-full ${meta.color}`}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <UserPlus className="w-4 h-4 text-brand-700" />
                <span>{t('reports.recruitment_title')}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50">
                  <div className="text-lg font-extrabold text-slate-900">
                    {overview.recruitment_summary.total}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {isAr ? 'الكل' : 'Total'}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50">
                  <div className="text-lg font-extrabold text-amber-700">
                    {overview.recruitment_summary.pending}
                  </div>
                  <div className="text-[11px] text-amber-700">
                    {isAr ? 'انتظار' : 'Pending'}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50">
                  <div className="text-lg font-extrabold text-emerald-700">
                    {overview.recruitment_summary.accepted}
                  </div>
                  <div className="text-[11px] text-emerald-700">
                    {isAr ? 'مقبول' : 'Accepted'}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-brand-50">
                  <div className="text-lg font-extrabold text-brand-800">
                    {overview.recruitment_summary.promoted}
                  </div>
                  <div className="text-[11px] text-brand-800">
                    {isAr ? 'مرقّى' : 'Promoted'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-sm font-bold text-slate-900">
            {t('reports.events_table_title')}
          </h2>
        </div>

        {loading && !overview ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !overview || overview.events_performance.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            {t('reports.empty_events')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 text-start">{t('reports.col_event')}</th>
                  <th className="py-3.5 px-4 text-start">{t('reports.col_sold')}</th>
                  <th className="py-3.5 px-4 text-start">{t('reports.col_attendance')}</th>
                  <th className="py-3.5 px-4 text-start">{t('reports.col_revenue')}</th>
                  <th className="py-3.5 px-4 text-start">{t('reports.col_tasks')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overview.events_performance.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {isAr ? ev.title_ar : ev.title_en}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {ev.tickets_sold} / {ev.capacity} ({ev.occupancy_rate}%)
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {ev.checked_in} ({ev.attendance_rate}%)
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-700">
                      ${ev.revenue.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {ev.tasks_completed} / {ev.tasks_total} ({ev.task_completion_rate}%)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
