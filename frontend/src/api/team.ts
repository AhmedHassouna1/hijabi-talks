import { apiClient as api } from './client'
import type { ApiResponse } from '../types/api'
import type { Event } from '../types/events'
import type {
  AssignEventPayload,
  CreateTeamMemberPayload,
  EventTeamAssignment,
  TeamListResponse,
  TeamMember,
  TeamStats,
  UpdateTeamMemberPayload,
} from '../types/team'

export const teamApi = {

  async getTeamMembers(params?: {
    search?: string
    department?: string
    status?: string
    is_lead?: boolean
    event_id?: number
    page?: number
    per_page?: number
  }): Promise<TeamListResponse> {
    const response = await api.get<ApiResponse<TeamListResponse>>('/admin/team', { params })
    return response.data.data
  },

  async getTeamStats(): Promise<TeamStats> {
    const response = await api.get<ApiResponse<TeamStats>>('/admin/team/stats')
    return response.data.data
  },

  async getTeamMember(id: number): Promise<TeamMember> {
    const response = await api.get<ApiResponse<TeamMember>>(`/admin/team/${id}`)
    return response.data.data
  },

  async createTeamMember(payload: CreateTeamMemberPayload): Promise<TeamMember> {
    const response = await api.post<ApiResponse<TeamMember>>('/admin/team', payload)
    return response.data.data
  },

  async updateTeamMember(id: number, payload: UpdateTeamMemberPayload): Promise<TeamMember> {
    const response = await api.put<ApiResponse<TeamMember>>(`/admin/team/${id}`, payload)
    return response.data.data
  },

  async deleteTeamMember(id: number): Promise<void> {
    await api.delete(`/admin/team/${id}`)
  },

  async assignEvent(userId: number, payload: AssignEventPayload): Promise<EventTeamAssignment> {
    const response = await api.post<ApiResponse<EventTeamAssignment>>(
      `/admin/team/${userId}/assign-event`,
      payload
    )
    return response.data.data
  },

  async unassignEvent(userId: number, eventId: number): Promise<void> {
    await api.delete(`/admin/team/${userId}/events/${eventId}`)
  },

  async getEventTeam(eventId: number): Promise<EventTeamAssignment[]> {
    const response = await api.get<ApiResponse<EventTeamAssignment[]>>(`/admin/events/${eventId}/team`)
    return response.data.data
  },

  async getMyProfile(): Promise<TeamMember> {
    const response = await api.get<ApiResponse<TeamMember>>('/team/my-profile')
    return response.data.data
  },

  async getMyEvents(): Promise<Event[]> {
    const response = await api.get<ApiResponse<Event[]>>('/team/my-events')
    return response.data.data
  },
}
