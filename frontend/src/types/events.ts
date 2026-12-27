export type EventCategory = 'conference' | 'workshop' | 'seminar' | 'meetup'

export type EventStatus = 'draft' | 'published' | 'completed' | 'cancelled'

export interface EventSchedule {
  id: number
  event_id: number
  day_number: number
  start_time: string
  end_time: string
  title: string
  title_ar: string
  title_en: string
  speaker_name?: string | null
  speaker_name_ar?: string | null
  speaker_name_en?: string | null
  description?: string | null
  description_ar?: string | null
  description_en?: string | null
  order: number
}

export interface EventMedia {
  id: number
  event_id: number
  media_type: 'image' | 'video'
  file_url: string
  caption?: string | null
  caption_ar?: string | null
  caption_en?: string | null
  display_order: number
}

export interface Event {
  id: number
  slug: string
  title: string
  title_ar: string
  title_en: string
  summary?: string | null
  summary_ar?: string | null
  summary_en?: string | null
  description: string
  description_ar: string
  description_en: string
  category: EventCategory
  category_label: {
    ar: string
    en: string
  }
  cover_image: string
  location_name: string
  location_name_ar: string
  location_name_en: string
  address?: string | null
  address_ar?: string | null
  address_en?: string | null
  google_maps_url?: string | null
  zeffy_form_url?: string | null
  zeffy_campaign_id?: string | null
  currency?: string
  start_date: string
  end_date: string
  capacity: number
  is_featured: boolean
  status: EventStatus
  status_label: {
    ar: string
    en: string
  }
  schedules?: EventSchedule[]
  media?: EventMedia[]
  created_at?: string
  updated_at?: string
}

export interface EventsListResponse {
  events: Event[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
}

export interface AdminEventsResponse {
  events: Event[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
  stats: {
    total: number
    published: number
    draft: number
    completed: number
  }
}

export interface CreateEventScheduleInput {
  day_number: number
  start_time: string
  end_time: string
  title_ar: string
  title_en: string
  speaker_name_ar?: string | null
  speaker_name_en?: string | null
  description_ar?: string | null
  description_en?: string | null
  order?: number
}

export interface CreateEventMediaInput {
  media_type: 'image' | 'video'
  file_url: string
  caption_ar?: string | null
  caption_en?: string | null
  display_order?: number
}

export interface CreateEventPayload {
  title_ar: string
  title_en: string
  slug?: string
  summary_ar?: string
  summary_en?: string
  description_ar: string
  description_en: string
  category: EventCategory
  cover_image: string
  location_name_ar: string
  location_name_en: string
  address_ar?: string
  address_en?: string
  google_maps_url?: string
  zeffy_form_url?: string
  zeffy_campaign_id?: string
  currency?: string
  start_date: string
  end_date: string
  capacity: number
  is_featured?: boolean
  status?: EventStatus
  schedules?: CreateEventScheduleInput[]
  media?: CreateEventMediaInput[]
}
