import { apiClient as api } from './client'
import type {
  Donation,
  DonationCheckoutPayload,
  DonationCheckoutResponse,
  DonationConfig,
  DonationStats,
} from '../types/donation'

export const donationsService = {

  async getConfig(): Promise<DonationConfig> {
    const res = await api.get('/donations/config')
    return res.data.data
  },

  async initiateCheckout(payload: DonationCheckoutPayload): Promise<DonationCheckoutResponse> {
    const res = await api.post('/donations/checkout', payload)
    return res.data.data
  },

  async verifySession(sessionId: string): Promise<Donation> {
    const res = await api.get(`/donations/verify/${sessionId}`)
    return res.data.data
  },

  async mockComplete(sessionId: string): Promise<Donation> {
    const res = await api.post('/donations/mock-complete', { session_id: sessionId })
    return res.data.data
  },

  async getReceipt(donationNumber: string): Promise<Donation> {
    const res = await api.get(`/donations/receipt/${donationNumber}`)
    return res.data.data
  },

  async getAdminDonations(params?: {
    status?: string
    search?: string
    date_from?: string
    date_to?: string
    page?: number
    per_page?: number
  }): Promise<{
    donations: Donation[]
    pagination: {
      total: number
      per_page: number
      current_page: number
      last_page: number
    }
    stats: DonationStats
  }> {
    const res = await api.get('/admin/donations', { params })
    return {
      donations: res.data.data.donations,
      pagination: res.data.data.pagination,
      stats: res.data.data.stats,
    }
  },

  async resendReceipt(donationId: number): Promise<Donation> {
    const res = await api.post(`/admin/donations/${donationId}/resend-receipt`)
    return res.data.data
  },
}
