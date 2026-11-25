import { apiClient as api } from './client'
import type {
  TicketTier,
  Booking,
  BookingPayload,
  TicketTierPayload,
  BookingStats,
} from '../types/bookings'

export const bookingsService = {
  /**
   * Fetch available ticket tiers for public event view
   */
  async getEventTicketTiers(slug: string, locale?: string): Promise<TicketTier[]> {
    const res = await api.get(`/events/${slug}/ticket-tiers`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  /**
   * Create a new booking reservation
   */
  async createBooking(payload: BookingPayload, locale?: string): Promise<Booking> {
    const res = await api.post('/bookings', payload, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  /**
   * Fetch booking details by booking number
   */
  async getBookingByNumber(bookingNumber: string, locale?: string): Promise<Booking> {
    const res = await api.get(`/bookings/${bookingNumber}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  /**
   * Admin: get all tiers for an event
   */
  async getAdminTicketTiers(eventId: number, locale?: string): Promise<TicketTier[]> {
    const res = await api.get(`/admin/events/${eventId}/ticket-tiers`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  /**
   * Admin: create ticket tier
   */
  async createAdminTicketTier(eventId: number, payload: TicketTierPayload): Promise<TicketTier> {
    const res = await api.post(`/admin/events/${eventId}/ticket-tiers`, payload)
    return res.data.data
  },

  /**
   * Admin: update ticket tier
   */
  async updateAdminTicketTier(tierId: number, payload: Partial<TicketTierPayload>): Promise<TicketTier> {
    const res = await api.put(`/admin/ticket-tiers/${tierId}`, payload)
    return res.data.data
  },

  /**
   * Admin: delete ticket tier
   */
  async deleteAdminTicketTier(tierId: number): Promise<void> {
    await api.delete(`/admin/ticket-tiers/${tierId}`)
  },

  /**
   * Admin: list all bookings with filters & pagination
   */
  async getAdminBookings(params?: {
    event_id?: number
    status?: string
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

  /**
   * Admin: get single booking
   */
  async getAdminBooking(id: number): Promise<Booking> {
    const res = await api.get(`/admin/bookings/${id}`)
    return res.data.data
  },

  /**
   * Admin: update booking status
   */
  async updateAdminBookingStatus(
    id: number,
    status: string,
    notes?: string
  ): Promise<Booking> {
    const res = await api.patch(`/admin/bookings/${id}/status`, { status, notes })
    return res.data.data
  },
}
