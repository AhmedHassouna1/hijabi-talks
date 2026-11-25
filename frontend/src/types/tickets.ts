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
  ticket_tier_id: number
  tier_name: string
  tier_price: number
  booking_number: string
  event_id?: number
  event_title?: string
  event_start_date?: string
  location_name?: string
  used_at?: string
  created_at: string
}
