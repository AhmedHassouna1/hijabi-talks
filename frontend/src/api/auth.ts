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
  /**
   * Register a new user
   */
  async register(payload: RegisterPayload): Promise<ApiResponse<AuthData>> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/register', payload)
    return response.data
  },

  /**
   * Login with email and password
   */
  async login(payload: LoginPayload): Promise<ApiResponse<AuthData>> {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', payload)
    return response.data
  },

  /**
   * Get current authenticated user profile
   */
  async getMe(): Promise<ApiResponse<{ user: User }>> {
    const response = await apiClient.get<ApiResponse<{ user: User }>>('/auth/me')
    return response.data
  },

  /**
   * Logout current device session
   */
  async logout(): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/logout')
    return response.data
  },

  /**
   * Logout all device sessions
   */
  async logoutAll(): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/logout-all')
    return response.data
  },

  /**
   * Request password reset token
   */
  async forgotPassword(payload: ForgotPasswordPayload): Promise<ApiResponse<{ email: string; reset_token: string | null }>> {
    const response = await apiClient.post<ApiResponse<{ email: string; reset_token: string | null }>>('/auth/forgot-password', payload)
    return response.data
  },

  /**
   * Reset password with token
   */
  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<null>> {
    const response = await apiClient.post<ApiResponse<null>>('/auth/reset-password', payload)
    return response.data
  },

  /**
   * Test Admin-only endpoint (RBAC check)
   */
  async getAdminStats(): Promise<ApiResponse<AdminStatsData>> {
    const response = await apiClient.get<ApiResponse<AdminStatsData>>('/admin/dashboard-stats')
    return response.data
  },

  /**
   * Test Team-level endpoint (RBAC check)
   */
  async getTeamPreview(): Promise<ApiResponse<TeamPreviewData>> {
    const response = await apiClient.get<ApiResponse<TeamPreviewData>>('/team/tasks-preview')
    return response.data
  },
}
