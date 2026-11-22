export type UserRole = 'admin' | 'team_member' | 'visitor'
export type UserStatus = 'active' | 'suspended'

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  role: UserRole
  role_label: {
    ar: string
    en: string
  }
  status: UserStatus
  avatar: string | null
  last_login_at: string | null
  created_at: string
}

export interface LoginPayload {
  email: string
  password: string
  device_name?: string
}

export interface RegisterPayload {
  name: string
  email: string
  phone?: string
  password: string
  password_confirmation: string
}

export interface AuthData {
  user: User
  token: string
  token_type: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  email: string
  token: string
  password: string
  password_confirmation: string
}

export interface AdminStatsData {
  total_users: number
  admins_count: number
  team_count: number
  visitors_count: number
  server_time: string
  authorized_as: string
}

export interface TeamPreviewData {
  authorized_role: string
  message: string
  team_modules: string[]
}
