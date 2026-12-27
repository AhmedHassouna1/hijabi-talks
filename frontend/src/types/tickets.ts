export type TicketStatusType = 'valid' | 'used' | 'cancelled' | 'refunded'

export interface DigitalTicket {
  id: number
  ticket_code: string
  attendee_name: string
  attendee_email?: string
  status: TicketStatusType
  status_label: string
  status_color: string
  security_hash: string
  qr_payload?: string
  ticket_tier_id: number
  tier_name: string
  tier_name_ar?: string
  tier_name_en?: string
  tier_price: number
  booking_number: string
  event_id?: number
  event_title?: string
  event_title_ar?: string
  event_title_en?: string
  event_start_date?: string
  event_end_date?: string | null
  is_event_ended?: boolean
  location_name?: string
  used_at?: string
  checked_in_by?: string
  created_at: string
}
