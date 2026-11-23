import { apiClient } from './client'
import type { ApiResponse } from '../types/api'
import type {
  Event,
  EventsListResponse,
  AdminEventsResponse,
  CreateEventPayload,
  EventSchedule,
  EventStatus,
} from '../types/events'

export const eventsService = {
  /**
   * Get public upcoming published events.
   */
  async getPublicEvents(
    params?: { category?: string; search?: string; page?: number; per_page?: number },
    locale?: string
  ): Promise<EventsListResponse> {
    const response = await apiClient.get<ApiResponse<EventsListResponse>>('/events', {
      params,
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Get featured event for hero banner.
   */
  async getFeaturedEvent(locale?: string): Promise<Event | null> {
    const response = await apiClient.get<ApiResponse<Event | null>>('/events/featured', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Get archived past events.
   */
  async getArchivedEvents(
    params?: { page?: number; per_page?: number },
    locale?: string
  ): Promise<EventsListResponse> {
    const response = await apiClient.get<ApiResponse<EventsListResponse>>('/events/archive', {
      params,
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Get event details by slug.
   */
  async getEventBySlug(slug: string, locale?: string): Promise<Event> {
    const response = await apiClient.get<ApiResponse<Event>>(`/events/${slug}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  // ================= ADMIN EVENTS API ================= //

  /**
   * Admin: List all events with filter and stats.
   */
  async getAdminEvents(params?: {
    status?: string
    category?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<AdminEventsResponse> {
    const response = await apiClient.get<ApiResponse<AdminEventsResponse>>('/admin/events', {
      params,
    })
    return response.data.data
  },

  /**
   * Admin: Create event.
   */
  async createEvent(payload: CreateEventPayload): Promise<Event> {
    const response = await apiClient.post<ApiResponse<Event>>('/admin/events', payload)
    return response.data.data
  },

  /**
   * Admin: Get event by ID.
   */
  async getEventById(id: number): Promise<Event> {
    const response = await apiClient.get<ApiResponse<Event>>(`/admin/events/${id}`)
    return response.data.data
  },

  /**
   * Admin: Update event.
   */
  async updateEvent(id: number, payload: Partial<CreateEventPayload>): Promise<Event> {
    const response = await apiClient.put<ApiResponse<Event>>(`/admin/events/${id}`, payload)
    return response.data.data
  },

  /**
   * Admin: Delete event.
   */
  async deleteEvent(id: number): Promise<void> {
    await apiClient.delete(`/admin/events/${id}`)
  },

  /**
   * Admin: Add agenda schedule session item.
   */
  async addScheduleItem(eventId: number, payload: Partial<EventSchedule>): Promise<EventSchedule> {
    const response = await apiClient.post<ApiResponse<EventSchedule>>(
      `/admin/events/${eventId}/schedules`,
      payload
    )
    return response.data.data
  },

  /**
   * Admin: Delete agenda schedule item.
   */
  async deleteScheduleItem(scheduleId: number): Promise<void> {
    await apiClient.delete(`/admin/events/schedules/${scheduleId}`)
  },

  /**
   * Admin: Update event status.
   */
  async updateEventStatus(eventId: number, status: EventStatus): Promise<Event> {
    const response = await apiClient.patch<ApiResponse<Event>>(`/admin/events/${eventId}/status`, {
      status,
    })
    return response.data.data
  },
}
