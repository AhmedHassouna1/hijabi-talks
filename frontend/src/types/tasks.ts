export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'completed' | 'cancelled'
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface TaskAssigneeInfo {
  id: number
  name: string
  email: string
  avatar?: string | null
  job_title?: string | null
  department?: string | null
}

export interface Task {
  id: number
  event_id?: number | null
  event?: {
    id: number
    slug: string
    title: string
    title_ar: string
    title_en: string
    status: string
  } | null
  title: string
  description?: string | null
  priority: TaskPriority
  priority_label: {
    ar: string
    en: string
  }
  priority_color: string
  status: TaskStatus
  status_label: {
    ar: string
    en: string
  }
  status_color: string
  due_date?: string | null
  is_overdue: boolean
  completed_at?: string | null
  created_by?: number | null
  creator_name?: string | null
  assignees: TaskAssigneeInfo[]
  created_at: string
  updated_at: string
}

export interface TaskStats {
  total: number
  todo: number
  in_progress: number
  in_review: number
  completed: number
  cancelled: number
  overdue: number
  completion_rate: number
}

export interface TaskListResponse {
  tasks: Task[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
  stats: TaskStats
}

export interface CreateTaskPayload {
  event_id?: number | null
  title: string
  description?: string
  priority: TaskPriority
  status?: TaskStatus
  due_date?: string | null
  assignee_ids?: number[]
}

export interface UpdateTaskPayload {
  event_id?: number | null
  title?: string
  description?: string
  priority?: TaskPriority
  status?: TaskStatus
  due_date?: string | null
  assignee_ids?: number[]
}
