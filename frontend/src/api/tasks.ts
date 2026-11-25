import { apiClient as api } from './client'
import type { ApiResponse } from '../types/api'
import type {
  CreateTaskPayload,
  Task,
  TaskListResponse,
  TaskStats,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/tasks'

export const tasksApi = {
  /**
   * List tasks with filters & pagination
   */
  async getTasks(params?: {
    event_id?: number | string
    status?: string
    priority?: string
    assignee_id?: number
    search?: string
    overdue?: boolean
    page?: number
    per_page?: number
  }): Promise<TaskListResponse> {
    const response = await api.get<ApiResponse<TaskListResponse>>('/admin/tasks', { params })
    return response.data.data
  },

  /**
   * Get task stats
   */
  async getStats(eventId?: number): Promise<TaskStats> {
    const response = await api.get<ApiResponse<TaskStats>>('/admin/tasks/stats', {
      params: eventId ? { event_id: eventId } : undefined,
    })
    return response.data.data
  },

  /**
   * Get single task
   */
  async getTask(id: number): Promise<Task> {
    const response = await api.get<ApiResponse<Task>>(`/admin/tasks/${id}`)
    return response.data.data
  },

  /**
   * Create new task
   */
  async createTask(payload: CreateTaskPayload): Promise<Task> {
    const response = await api.post<ApiResponse<Task>>('/admin/tasks', payload)
    return response.data.data
  },

  /**
   * Update task
   */
  async updateTask(id: number, payload: UpdateTaskPayload): Promise<Task> {
    const response = await api.put<ApiResponse<Task>>(`/admin/tasks/${id}`, payload)
    return response.data.data
  },

  /**
   * Quick status patch
   */
  async updateStatus(id: number, status: TaskStatus): Promise<Task> {
    const response = await api.patch<ApiResponse<Task>>(`/admin/tasks/${id}/status`, { status })
    return response.data.data
  },

  /**
   * Delete task
   */
  async deleteTask(id: number): Promise<void> {
    await api.delete(`/admin/tasks/${id}`)
  },

  /**
   * Get team member's assigned tasks
   */
  async getMyTasks(params?: { event_id?: number | string; status?: string }): Promise<Task[]> {
    const response = await api.get<ApiResponse<Task[]>>('/team/my-tasks', { params })
    return response.data.data
  },

  /**
   * Team member updates their assigned task status
   */
  async updateMyTaskStatus(id: number, status: TaskStatus): Promise<Task> {
    const response = await api.patch<ApiResponse<Task>>(`/team/tasks/${id}/status`, { status })
    return response.data.data
  },
}
