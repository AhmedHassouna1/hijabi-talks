export interface BilingualText {
  ar: string
  en: string
}

export interface SiteSetting {
  id: number
  group: string
  key: string
  type: string
  value: any
  localized_value?: any
  updated_at?: string
}

export interface HeroSlide {
  id: number
  image_url: string
  raw_image_url?: string
  caption?: string | null
  caption_ar?: string | null
  caption_en?: string | null
  display_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface Partner {
  id: number
  name: string
  name_ar: string
  name_en: string
  logo_url: string
  website_url?: string | null
  display_order: number
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export interface ContactMessage {
  id: number
  name: string
  email: string
  phone?: string | null
  subject: string
  message: string
  status: 'unread' | 'read' | 'replied' | 'archived'
  status_label: {
    ar: string
    en: string
  }
  ip_address?: string | null
  admin_notes?: string | null
  created_at: string
  updated_at?: string
}

export interface HomeCmsData {
  hero: Record<string, string>
  hero_slides: HeroSlide[]
  stats: Record<string, string>
  about_preview: {
    tagline: string | null
    summary: string | null
    story_short: string | null
  }
  partners: Partner[]
  contact_preview: {
    email: string | null
    phone: string | null
    location: string | null
  }
  social_links: Record<string, string>
}

export interface AboutCmsData {
  about: Record<string, string>
  stats: Record<string, string>
  partners: Partner[]
}

export interface ContactInfoData {
  contact_info: Record<string, string>
  social_links: Record<string, string>
}

export interface ContactFormPayload {
  name: string
  email: string
  phone?: string
  subject: string
  message: string
}

export interface AdminCmsSettingsResponse {
  settings: Record<string, Record<string, { id: number; key: string; type: string; value: any }>>
  raw: SiteSetting[]
}

export interface AdminMessagesResponse {
  messages: ContactMessage[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
  unread_count: number
}
