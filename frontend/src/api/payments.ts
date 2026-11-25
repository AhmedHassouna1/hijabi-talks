import { apiClient as api } from './client'
import type { Payment, PaymentStats } from '../types/payments'

export const paymentsService = {
  /**
   * Admin: List payments with filters & metrics
   */
  async getAdminPayments(params?: {
    status?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<{
    payments: Payment[]
    pagination: {
      total: number
      per_page: number
      current_page: number
      last_page: number
    }
    stats: PaymentStats
  }> {
    const res = await api.get('/admin/payments', { params })
    return {
      payments: res.data.data.payments,
      pagination: res.data.data.pagination,
      stats: res.data.data.stats,
    }
  },

  /**
   * Admin: Get single payment transaction details
   */
  async getAdminPayment(id: number): Promise<Payment> {
    const res = await api.get(`/admin/payments/${id}`)
    return res.data.data
  },

  /**
   * Admin: Process refund for a payment
   */
  async refundAdminPayment(id: number): Promise<Payment> {
    const res = await api.post(`/admin/payments/${id}/refund`)
    return res.data.data
  },
}
