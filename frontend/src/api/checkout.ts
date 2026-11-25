import { apiClient as api } from './client'
import type { CheckoutSessionResponse, Payment } from '../types/payments'
import type { Booking } from '../types/bookings'
import type { DigitalTicket } from '../types/tickets'

export const checkoutService = {
  /**
   * Create a Stripe Checkout Session for a pending booking
   */
  async createSession(
    bookingNumber: string,
    successUrl?: string,
    cancelUrl?: string
  ): Promise<CheckoutSessionResponse> {
    const res = await api.post('/checkout/session', {
      booking_number: bookingNumber,
      success_url: successUrl,
      cancel_url: cancelUrl,
    })
    return res.data.data
  },

  /**
   * Verify session after returning from Stripe checkout
   */
  async verifySession(sessionId: string, locale?: string): Promise<{
    payment: Payment
    booking: Booking
    tickets: DigitalTicket[]
  }> {
    const res = await api.get(`/checkout/verify/${sessionId}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },

  /**
   * Mock Stripe checkout complete (development/sandbox helper)
   */
  async mockComplete(sessionId: string): Promise<any> {
    const res = await api.post('/checkout/mock-complete', { session_id: sessionId })
    return res.data.data
  },

  /**
   * Public ticket details lookup by code
   */
  async getTicket(ticketCode: string, locale?: string): Promise<DigitalTicket> {
    const res = await api.get(`/tickets/${ticketCode}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return res.data.data
  },
}
