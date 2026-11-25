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
  /**
   * List team members with filters and pagination
   */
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

  /**
   * Get overall team statistics and KPIs
   */
  async getTeamStats(): Promise<TeamStats> {
    const response = await api.get<ApiResponse<TeamStats>>('/admin/team/stats')
    return response.data.data
  },

  /**
   * Get single team member details with profile and events
   */
  async getTeamMember(id: number): Promise<TeamMember> {
    const response = await api.get<ApiResponse<TeamMember>>(`/admin/team/${id}`)
    return response.data.data
  },

  /**
   * Create a new team member
   */
  async createTeamMember(payload: CreateTeamMemberPayload): Promise<TeamMember> {
    const response = await api.post<ApiResponse<TeamMember>>('/admin/team', payload)
    return response.data.data
  },

  /**
   * Update an existing team member
   */
  async updateTeamMember(id: number, payload: UpdateTeamMemberPayload): Promise<TeamMember> {
    const response = await api.put<ApiResponse<TeamMember>>(`/admin/team/${id}`, payload)
    return response.data.data
  },

  /**
   * Remove a team member
   */
  async deleteTeamMember(id: number): Promise<void> {
    await api.delete(`/admin/team/${id}`)
  },

  /**
   * Assign team member to an event
   */
  async assignEvent(userId: number, payload: AssignEventPayload): Promise<EventTeamAssignment> {
    const response = await api.post<ApiResponse<EventTeamAssignment>>(
      `/admin/team/${userId}/assign-event`,
      payload
    )
    return response.data.data
  },

  /**
   * Unassign team member from an event
   */
  async unassignEvent(userId: number, eventId: number): Promise<void> {
    await api.delete(`/admin/team/${userId}/events/${eventId}`)
  },

  /**
   * Get all team members assigned to a specific event
   */
  async getEventTeam(eventId: number): Promise<EventTeamAssignment[]> {
    const response = await api.get<ApiResponse<EventTeamAssignment[]>>(`/admin/events/${eventId}/team`)
    return response.data.data
  },

  /**
   * Get logged-in member's workspace profile
   */
  async getMyProfile(): Promise<TeamMember> {
    const response = await api.get<ApiResponse<TeamMember>>('/team/my-profile')
    return response.data.data
  },

  /**
   * Get logged-in member's assigned events
   */
  async getMyEvents(): Promise<Event[]> {
    const response = await api.get<ApiResponse<Event[]>>('/team/my-events')
    return response.data.data
  },
}
