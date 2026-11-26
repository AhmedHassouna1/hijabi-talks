import { apiClient as api } from './client'
import type {
  ApplicationStatus,
  RecruitmentApplication,
  RecruitmentForm,
  RecruitmentStats,
} from '../types/recruitment'

export const recruitmentService = {

  async getPublicForm(): Promise<RecruitmentForm> {
    const res = await api.get('/recruitment/form')
    return res.data.data
  },

  async submitApplication(payload: {
    applicant_name: string
    applicant_email: string
    applicant_phone?: string
    answers: Record<string, any>
    files?: Record<string, File>
  }): Promise<RecruitmentApplication> {
    const formData = new FormData()
    formData.append('applicant_name', payload.applicant_name)
    formData.append('applicant_email', payload.applicant_email)
    if (payload.applicant_phone) {
      formData.append('applicant_phone', payload.applicant_phone)
    }
    formData.append('answers', JSON.stringify(payload.answers))

    if (payload.files) {
      Object.entries(payload.files).forEach(([key, file]) => {
        if (file) {
          formData.append(`files[${key}]`, file)
        }
      })
    }

    const res = await api.post('/recruitment/apply', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data.data
  },

  async getAdminForm(): Promise<RecruitmentForm> {
    const res = await api.get('/admin/recruitment/form')
    return res.data.data
  },

  async updateAdminForm(data: Partial<RecruitmentForm>): Promise<RecruitmentForm> {
    const res = await api.put('/admin/recruitment/form', data)
    return res.data.data
  },

  async toggleStatus(isOpen: boolean): Promise<RecruitmentForm> {
    const res = await api.patch('/admin/recruitment/form/toggle', { is_open: isOpen })
    return res.data.data
  },

  async getApplications(params?: {
    status?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<{
    applications: RecruitmentApplication[]
    pagination: {
      total: number
      per_page: number
      current_page: number
      last_page: number
    }
    stats: RecruitmentStats
  }> {
    const res = await api.get('/admin/recruitment/applications', { params })
    return {
      applications: res.data.data.applications,
      pagination: res.data.data.pagination,
      stats: res.data.data.stats,
    }
  },

  async updateApplicationStatus(
    id: number,
    status: Exclude<ApplicationStatus, 'promoted'>,
    adminNotes?: string
  ): Promise<RecruitmentApplication> {
    const res = await api.patch(`/admin/recruitment/applications/${id}/status`, {
      status,
      admin_notes: adminNotes,
    })
    return res.data.data
  },

  async promoteApplicant(
    id: number,
    data: {
      department: string
      job_title_ar: string
      job_title_en: string
      is_lead?: boolean
    }
  ): Promise<RecruitmentApplication> {
    const res = await api.post(`/admin/recruitment/applications/${id}/promote`, data)
    return res.data.data
  },
}
