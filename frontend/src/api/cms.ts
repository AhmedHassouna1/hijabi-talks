import { apiClient } from './client'
import type { ApiResponse } from '../types/api'
import type {
  HomeCmsData,
  AboutCmsData,
  ContactInfoData,
  ContactFormPayload,
  Partner,
  ContactMessage,
  AdminCmsSettingsResponse,
  AdminMessagesResponse,
  SiteSetting,
} from '../types/cms'

export const cmsService = {
  /**
   * Fetch home page CMS data.
   */
  async getHomeCms(locale?: string): Promise<HomeCmsData> {
    const response = await apiClient.get<ApiResponse<HomeCmsData>>('/cms/home', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Fetch detailed about page CMS data.
   */
  async getAboutCms(locale?: string): Promise<AboutCmsData> {
    const response = await apiClient.get<ApiResponse<AboutCmsData>>('/cms/about', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Fetch contact info and social channels.
   */
  async getContactInfo(locale?: string): Promise<ContactInfoData> {
    const response = await apiClient.get<ApiResponse<ContactInfoData>>('/cms/contact-info', {
      headers: locale ? { 'X-Locale': locale } : undefined,
    })
    return response.data.data
  },

  /**
   * Submit an inquiry via contact form.
   */
  async submitContact(payload: ContactFormPayload): Promise<ContactMessage> {
    const response = await apiClient.post<ApiResponse<ContactMessage>>('/cms/contact', payload)
    return response.data.data
  },

  // ================= ADMIN CMS API ================= //

  /**
   * Admin: Get all site settings grouped.
   */
  async getAdminSettings(): Promise<AdminCmsSettingsResponse> {
    const response = await apiClient.get<ApiResponse<AdminCmsSettingsResponse>>('/admin/cms/settings')
    return response.data.data
  },

  /**
   * Admin: Bulk update settings.
   */
  async updateAdminSettings(settings: Record<string, any> | Array<{ key: string; value: any }>): Promise<SiteSetting[]> {
    const response = await apiClient.put<ApiResponse<SiteSetting[]>>('/admin/cms/settings', { settings })
    return response.data.data
  },

  /**
   * Admin: Get all partners.
   */
  async getAdminPartners(): Promise<Partner[]> {
    const response = await apiClient.get<ApiResponse<Partner[]>>('/admin/cms/partners')
    return response.data.data
  },

  /**
   * Admin: Create a new partner.
   */
  async createPartner(data: Partial<Partner>): Promise<Partner> {
    const response = await apiClient.post<ApiResponse<Partner>>('/admin/cms/partners', data)
    return response.data.data
  },

  /**
   * Admin: Update partner.
   */
  async updatePartner(id: number, data: Partial<Partner>): Promise<Partner> {
    const response = await apiClient.put<ApiResponse<Partner>>(`/admin/cms/partners/${id}`, data)
    return response.data.data
  },

  /**
   * Admin: Delete partner.
   */
  async deletePartner(id: number): Promise<void> {
    await apiClient.delete(`/admin/cms/partners/${id}`)
  },

  /**
   * Admin: Get paginated contact messages.
   */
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

  /**
   * Admin: Get message details.
   */
  async getMessage(id: number): Promise<ContactMessage> {
    const response = await apiClient.get<ApiResponse<ContactMessage>>(`/admin/cms/messages/${id}`)
    return response.data.data
  },

  /**
   * Admin: Update message status and admin notes.
   */
  async updateMessageStatus(id: number, status: string, admin_notes?: string): Promise<ContactMessage> {
    const response = await apiClient.patch<ApiResponse<ContactMessage>>(`/admin/cms/messages/${id}/status`, {
      status,
      admin_notes,
    })
    return response.data.data
  },

  /**
   * Admin: Delete contact message.
   */
  async deleteMessage(id: number): Promise<void> {
    await apiClient.delete(`/admin/cms/messages/${id}`)
  },
}
