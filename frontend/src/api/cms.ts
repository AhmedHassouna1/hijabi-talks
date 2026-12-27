import { apiClient } from './client'
import type { ApiResponse } from '../types/api'
import type {
  HomeCmsData,
  AboutCmsData,
  ContactInfoData,
  ContactFormPayload,
  HeroSlide,
  Partner,
  ContactMessage,
  AdminCmsSettingsResponse,
  AdminMessagesResponse,
  SiteSetting,
} from '../types/cms'

export const cmsService = {

  async getHomeCms(locale?: string): Promise<HomeCmsData> {
    const response = await apiClient.get<ApiResponse<HomeCmsData>>('/cms/home', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  async getAboutCms(locale?: string): Promise<AboutCmsData> {
    const response = await apiClient.get<ApiResponse<AboutCmsData>>('/cms/about', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  async getContactInfo(locale?: string): Promise<ContactInfoData> {
    const response = await apiClient.get<ApiResponse<ContactInfoData>>('/cms/contact-info', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  async submitContact(payload: ContactFormPayload): Promise<ContactMessage> {
    const response = await apiClient.post<ApiResponse<ContactMessage>>('/cms/contact', payload)
    return response.data.data
  },

  async getAdminSettings(): Promise<AdminCmsSettingsResponse> {
    const response = await apiClient.get<ApiResponse<AdminCmsSettingsResponse>>('/admin/cms/settings')
    return response.data.data
  },

  async updateAdminSettings(settings: Record<string, any> | Array<{ key: string; value: any }>): Promise<SiteSetting[]> {
    const response = await apiClient.put<ApiResponse<SiteSetting[]>>('/admin/cms/settings', { settings })
    return response.data.data
  },

  async getAdminHeroSlides(): Promise<HeroSlide[]> {
    const response = await apiClient.get<ApiResponse<HeroSlide[]>>('/admin/cms/hero-slides')
    return response.data.data
  },

  async uploadHeroSlideImage(file: File): Promise<string> {
    const formData = new FormData()
    formData.append('file', file)
    const response = await apiClient.post<ApiResponse<{ url: string; path: string }>>(
      '/admin/cms/hero-slides/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )
    return response.data.data.url
  },

  async createHeroSlide(data: {
    image_url: string
    caption_ar?: string | null
    caption_en?: string | null
    display_order?: number
    is_active?: boolean
  }): Promise<HeroSlide> {
    const response = await apiClient.post<ApiResponse<HeroSlide>>('/admin/cms/hero-slides', data)
    return response.data.data
  },

  async updateHeroSlide(
    id: number,
    data: Partial<{
      image_url: string
      caption_ar: string | null
      caption_en: string | null
      display_order: number
      is_active: boolean
    }>
  ): Promise<HeroSlide> {
    const response = await apiClient.put<ApiResponse<HeroSlide>>(`/admin/cms/hero-slides/${id}`, data)
    return response.data.data
  },

  async deleteHeroSlide(id: number): Promise<void> {
    await apiClient.delete(`/admin/cms/hero-slides/${id}`)
  },

  async getAdminPartners(): Promise<Partner[]> {
    const response = await apiClient.get<ApiResponse<Partner[]>>('/admin/cms/partners')
    return response.data.data
  },

  async createPartner(data: Partial<Partner>): Promise<Partner> {
    const response = await apiClient.post<ApiResponse<Partner>>('/admin/cms/partners', data)
    return response.data.data
  },

  async updatePartner(id: number, data: Partial<Partner>): Promise<Partner> {
    const response = await apiClient.put<ApiResponse<Partner>>(`/admin/cms/partners/${id}`, data)
    return response.data.data
  },

  async deletePartner(id: number): Promise<void> {
    await apiClient.delete(`/admin/cms/partners/${id}`)
  },

  async getMessages(params?: {
    status?: string
    search?: string
    page?: number
    per_page?: number
  }): Promise<AdminMessagesResponse> {
    const response = await apiClient.get<ApiResponse<AdminMessagesResponse>>('/admin/cms/messages', {
      params,
    })
    return response.data.data
  },

  async getMessage(id: number): Promise<ContactMessage> {
    const response = await apiClient.get<ApiResponse<ContactMessage>>(`/admin/cms/messages/${id}`)
    return response.data.data
  },

  async updateMessageStatus(id: number, status: string, admin_notes?: string): Promise<ContactMessage> {
    const response = await apiClient.patch<ApiResponse<ContactMessage>>(`/admin/cms/messages/${id}/status`, {
      status,
      admin_notes,
    })
    return response.data.data
  },

  async deleteMessage(id: number): Promise<void> {
    await apiClient.delete(`/admin/cms/messages/${id}`)
  },
}
