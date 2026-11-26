import { apiClient } from './client'
import type { ApiResponse } from '../types/api'
import type {
  AuthData,
  LoginPayload,
  RegisterPayload,
  User,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  AdminStatsData,
  TeamPreviewData,
} from '../types/auth'

export const authService = {

  async register(payload: RegisterPayload): Promise<ApiResponse<AuthData>> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/register', payload)
    return response.data
  },

  async login(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', payload)
    return response.data
  },

  async getMe(): Promise<ApiResponse<{ user: User }>> {
    const response = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me')
    return response.data
  },

  async logout(): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/logout')
    return response.data
  },

  async logoutAll(): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/logout-all')
    return response.data
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<ApiResponse<{ email: string; reset_token: string | null }>> {
    const response = await apiClient.post<ApiResponse<{ email: string; reset_token: string | null }>>('/auth/forgot-password', payload)
    return response.data
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/reset-password', payload)
    return response.data
  },

  async getAdminStats(): Promise<ApiResponse<AdminStatsData>> {
    const response = await apiClient.get<ApiResponse<AdminStatsData>>('/admin/dashboard-stats')
    return response.data
  },

  async getTeamPreview(): Promise<ApiResponse<TeamPreviewData>> {
    const response = await apiClient.get<ApiResponse<TeamPreviewData>>('/team/tasks-preview')
    return response.data
  },
}
