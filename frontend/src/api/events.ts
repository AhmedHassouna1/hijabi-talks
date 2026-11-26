import { apiClient } from './client'
import type { ApiResponse } from '../types/api'
import type {
  Event,
  EventsListResponse,
  AdminEventsResponse,
  CreateEventPayload,
  EventSchedule,
  EventMedia,
  EventStatus,
} from '../types/events'

export const eventsService = {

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

  async getFeaturedEvent(locale?: string): Promise<Event | null> {
    const response = await apiClient.get<ApiResponse<Event | null>>('/events/featured', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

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

  async getEventBySlug(slug: string, locale?: string): Promise<Event> {
    const response = await apiClient.get<ApiResponse<Event>>(`/events/${slug}`, {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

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

  async createEvent(payload: CreateEventPayload): Promise<Event> {
    const response = await apiClient.post<ApiResponse<Event>>('/admin/events', payload)
    return response.data.data
  },

  async getEventById(id: number): Promise<Event> {
    const response = await apiClient.get<ApiResponse<Event>>(`/admin/events/${id}`)
    return response.data.data
  },

  async updateEvent(id: number, payload: Partial<CreateEventPayload>): Promise<Event> {
    const response = await apiClient.put<ApiResponse<Event>>(`/admin/events/${id}`, payload)
    return response.data.data
  },

  async deleteEvent(id: number): Promise<void> {
    await apiClient.delete(`/admin/events/${id}`)
  },

  async addScheduleItem(eventId: number, payload: Partial<EventSchedule>): Promise<EventSchedule> {
    const response = await apiClient.post<ApiResponse<EventSchedule>>(
      `/admin/events/${eventId}/schedules`,
      payload
    )
    return response.data.data
  },

  async deleteScheduleItem(scheduleId: number): Promise<void> {
    await apiClient.delete(`/admin/events/schedules/${scheduleId}`)
  },

  async uploadMedia(file: File): Promise<{ url: string; path: string }> {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiClient.post<ApiResponse<{ url: string; path: string }>>(
      '/admin/events/upload-media',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      }
    )
    return response.data.data
  },

  async addMediaItem(eventId: number, payload: Partial<EventMedia>): Promise<EventMedia> {
    const response = await apiClient.post<ApiResponse<EventMedia>>(
      `/admin/events/${eventId}/media`,
      payload
    )
    return response.data.data
  },

  async deleteMediaItem(mediaId: number): Promise<void> {
    await apiClient.delete(`/admin/events/media/${mediaId}`)
  },

  async updateEventStatus(eventId: number, status: EventStatus): Promise<Event> {
    const response = await apiClient.patch<ApiResponse<Event>>(`/admin/events/${eventId}/status`, {
      status,
    })
    return response.data.data
  },
}
