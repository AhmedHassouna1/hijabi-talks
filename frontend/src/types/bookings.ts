import type { Event } from './events'
import type { DigitalTicket } from './tickets'

export interface TicketTier {
  id: number
  event_id: number
  name_ar: string
  name_en: string
  name: string
  description_ar?: string | null
  description_en?: string | null
  description?: string | null
  price: number
  capacity: number
  max_per_order: number
  reserved_count: number
  remaining_capacity: number
  is_sold_out: boolean
  is_sale_open: boolean
  sales_start_date?: string | null
  sales_end_date?: string | null
  is_active: boolean
  sort_order: number
  created_at?: string
}

export interface BookingAttendee {
  name: string
  email?: string
}

export interface BookingItem {
  id: number
  ticket_tier_id: number
  tier_name?: string | null
  quantity: number
  unit_price: number
  subtotal: number
  attendee_details?: BookingAttendee[] | null
  ticket_tier?: TicketTier
}

export type BookingStatusType = 'pending' | 'confirmed' | 'cancelled' | 'expired'

export interface Booking {
  id: number
  booking_number: string
  event_id: number
  event?: Event
  customer_name: string
  customer_email: string
  customer_phone?: string | null
  total_quantity: number
  total_amount: number
  currency: string
  status: BookingStatusType
  status_label: string
  status_color: string
  is_complimentary?: boolean
  granted_by_name?: string | null
  expires_at?: string | null
  is_expired: boolean
  notes?: string | null
  items: BookingItem[]
  tickets?: DigitalTicket[]
  created_at: string
}

export interface BookingPayloadItem {
  ticket_tier_id: number
  quantity: number
  attendee_details?: BookingAttendee[]
}

export interface BookingPayload {
  event_id: number
  customer_name: string
  customer_email: string
  customer_phone?: string
  currency?: string
  notes?: string
  items: BookingPayloadItem[]
}

export interface TicketTierPayload {
  name_ar: string
  name_en: string
  description_ar?: string
  description_en?: string
  price: number
  capacity: number
  max_per_order: number
  sales_start_date?: string
  sales_end_date?: string
  is_active?: boolean
  sort_order?: number
}

export interface BookingStats {
  total: number
  confirmed: number
  pending: number
  cancelled: number
  complimentary?: number
  total_sales: number
}

export interface GrantComplimentaryPayload {
  event_id: number
  customer_name: string
  customer_email: string
  customer_phone?: string
  notes?: string
  send_email?: boolean
  items: BookingPayloadItem[]
}
