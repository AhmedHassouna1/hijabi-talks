import { apiClient as api } from './client'
import type { ReportExportType, ReportsOverview } from '../types/reports'

export const reportsService = {

  async getOverview(params?: {
    date_from?: string
    date_to?: string
  }): Promise<ReportsOverview> {
    const res = await api.get('/admin/reports/overview', { params })
    return res.data.data
  },

  async exportCsv(
    type: ReportExportType,
    params?: { date_from?: string; date_to?: string }
  ): Promise<void> {
    const res = await api.get('/admin/reports/export', {
      params: { type, ...params },
      responseType: 'blob',
    })

    const blob = new Blob([res.data], { type: 'text/csv;charset=utf-8;' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `hijabi-talks-${type}-report.csv`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  },
}
