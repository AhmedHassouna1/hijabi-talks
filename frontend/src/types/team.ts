import type { UserStatus } from './auth'

export type TeamDepartment = 'operations' | 'media' | 'reception' | 'marketing' | 'logistics'

export interface TeamProfile {
  job_title_ar: string
  job_title_en: string
  job_title?: string
  department: TeamDepartment
  department_label: {
    ar: string
    en: string
  }
  department_color: string
  bio_ar?: string | null
  bio_en?: string | null
  bio?: string | null
  emergency_contact?: string | null
  is_lead: boolean
}

export interface AssignedEventSummary {
  id: number
  slug: string
  title: string
  title_ar: string
  title_en: string
  start_date?: string
  location_name?: string
  status: string
  role_in_event: string
  notes?: string | null
  assigned_at?: string
}

export interface TeamMember {
  id: number
  name: string
  email: string
  phone?: string | null
  role: 'admin' | 'team_member'
  role_label: {
    ar: string
    en: string
  }
  status: UserStatus
  avatar?: string | null
  last_login_at?: string | null
  created_at: string
  profile?: TeamProfile | null
  assigned_events_count: number
  assigned_events?: AssignedEventSummary[]
}

export interface TeamStats {
  total_members: number
  active_members: number
  suspended_members: number
  leads_count: number
  total_event_assignments: number
  departments: Record<TeamDepartment, number>
}

export interface TeamListResponse {
  members: TeamMember[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
  stats: TeamStats
}

export interface CreateTeamMemberPayload {
  name: string
  email: string
  phone?: string
  password?: string
  role?: 'admin' | 'team_member'
  status?: UserStatus
  job_title_ar: string
  job_title_en: string
  department: TeamDepartment
  bio_ar?: string
  bio_en?: string
  emergency_contact?: string
  is_lead?: boolean
  assignments?: Array<{
    event_id: number
    role_in_event?: string
    notes?: string
  }>
}

export interface UpdateTeamMemberPayload {
  name?: string
  email?: string
  phone?: string
  password?: string
  role?: 'admin' | 'team_member'
  status?: UserStatus
  job_title_ar?: string
  job_title_en?: string
  department?: TeamDepartment
  bio_ar?: string
  bio_en?: string
  emergency_contact?: string
  is_lead?: boolean
}

export interface AssignEventPayload {
  event_id: number
  role_in_event: string
  notes?: string
}

export interface EventTeamAssignment {
  id: number
  event_id: number
  user_id: number
  role_in_event: string
  notes?: string | null
  assigned_at: string
  member?: {
    id: number
    name: string
    email: string
    phone?: string | null
    status: string
    department?: TeamDepartment
    department_label?: string | null
    job_title?: string | null
    is_lead: boolean
  }
}
