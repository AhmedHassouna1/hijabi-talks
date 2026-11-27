import { apiClient as api } from './client'
import type {
  TicketTier,
  Booking,
  BookingPayload,
  TicketTierPayload,
  BookingStats,
  GrantComplimentaryPayload,
} from '../types/bookings'

export const bookingsService = {

  async getEventTicketTiers(slug: string, locale?: string): Promise<TicketTier[]> {
    const res = await api.get(`/events/${slug}/ticket-tiers`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  async createBooking(payload: BookingPayload, locale?: string): Promise<Booking> {
    const res = await api.post('/bookings', payload, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  async getBookingByNumber(bookingNumber: string, locale?: string): Promise<Booking> {
    const res = await api.get(`/bookings/${bookingNumber}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  async getMyBookings(locale?: string): Promise<Booking[]> {
    const res = await api.get('/my-bookings', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  async getAdminTicketTiers(eventId: number, locale?: string): Promise<TicketTier[]> {
    const res = await api.get(`/admin/events/${eventId}/ticket-tiers`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  async createAdminTicketTier(eventId: number, payload: TicketTierPayload): Promise<TicketTier> {
    const res = await api.post(`/admin/events/${eventId}/ticket-tiers`, payload)
    return res.data.data
  },

  async updateAdminTicketTier(tierId: number, payload: Partial<TicketTierPayload>): Promise<TicketTier> {
    const res = await api.put(`/admin/ticket-tiers/${tierId}`, payload)
    return res.data.data
  },

  async deleteAdminTicketTier(tierId: number): Promise<void> {
    await api.delete(`/admin/ticket-tiers/${tierId}`)
  },

  async getAdminBookings(params?: {
    event_id?: number
    status?: string
    is_complimentary?: string | boolean
    search?: string
    page?: number
    per_page?: number
  }): Promise<{
    bookings: Booking[]
    pagination: {
      total: number
      per_page: number
      current_page: number
      last_page: number
    }
    stats: BookingStats
  }> {
    const res = await api.get('/admin/bookings', { params })
    return {
      bookings: res.data.data.bookings,
      pagination: res.data.data.pagination,
      stats: res.data.data.stats,
    }
  },

  async getAdminBooking(id: number): Promise<Booking> {
    const res = await api.get(`/admin/bookings/${id}`)
    return res.data.data
  },

  async updateAdminBookingStatus(
    id: number,
    status: string,
    notes?: string
  ): Promise<Booking> {
    const res = await api.patch(`/admin/bookings/${id}/status`, { status, notes })
    return res.data.data
  },

  async grantComplimentaryTicket(payload: GrantComplimentaryPayload): Promise<Booking> {
    const res = await api.post('/admin/bookings/grant', payload)
    return res.data.data
  },
}
