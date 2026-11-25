import { apiClient as api } from './client'
import type { ApiResponse } from '../types/api'
import type { CheckInLog, CheckInStats, CheckInVerifyPayload, CheckInVerifyResult } from '../types/checkin'
import type { DigitalTicket } from '../types/tickets'

export const checkInApi = {
  /**
   * Verify and process ticket check-in at gate
   */
  async verify(payload: CheckInVerifyPayload): Promise<CheckInVerifyResult> {
    try {
      const response = await api.post<ApiResponse<DigitalTicket>>('/checkin/verify', payload)
      return {
        success: true,
        status: 'success',
        message: response.data.message || 'Check-in confirmed!',
        ticket: response.data.data,
      }
    } catch (err: any) {
      // Formatted API response errors from client interceptor
      const status = err.status
      const errors = err.errors || {}

      if (status === 409) {
        return {
          success: false,
          status: 'duplicate',
          message: err.message || 'Warning: Ticket has already been used!',
          ticket: errors.ticket || null,
          first_used_at: errors.first_used_at,
          checked_in_by: errors.checked_in_by,
        }
      }

      if (status === 404) {
        return {
          success: false,
          status: 'not_found',
          message: err.message || 'Ticket code not found.',
        }
      }

      if (status === 422) {
        return {
          success: false,
          status: 'invalid_status',
          message: err.message || 'Ticket is not valid for entry.',
          ticket: errors.ticket || null,
        }
      }

      return {
        success: false,
        status: 'error',
        message: err.message || 'Failed to verify ticket.',
      }
    }
  },

  /**
   * Fetch live gate attendance KPIs for an event
   */
  async getEventStats(eventId: number): Promise<CheckInStats> {
    const response = await api.get<ApiResponse<CheckInStats>>(`/checkin/events/${eventId}/stats`)
    return response.data.data
  },

  /**
   * Fetch gatekeeper's recent check-in scan history
   */
  async getGatekeeperHistory(limit: number = 20): Promise<CheckInLog[]> {
    const response = await api.get<ApiResponse<CheckInLog[]>>('/checkin/history', {
      params: { limit },
    })
    return response.data.data
  },
}
