import { DigitalTicket } from './tickets'

export interface CheckInStats {
  event_id: number
  event_title: string
  total_issued: number
  total_attended: number
  remaining_to_arrive: number
  attendance_rate: number
  recent_scans: Array<{
    id: number
    ticket_code: string
    attendee_name: string
    tier_name: string
    scanned_at: string
    scanner_name?: string
  }>
}

export interface CheckInLog {
  id: number
  ticket_id: number
  ticket_code: string
  attendee_name: string
  tier_name_ar?: string
  tier_name_en?: string
  event_id?: number
  event_title_ar?: string
  event_title_en?: string
  status: 'success' | 'duplicate_attempt' | 'invalid_status' | 'wrong_event' | 'hash_mismatch'
  scanned_at: string
  scanner_name?: string
  notes?: string
}

export interface CheckInVerifyPayload {
  ticket_code: string
  security_hash?: string
  event_id?: number
}

export interface CheckInVerifyResult {
  success: boolean
  status: 'success' | 'duplicate' | 'invalid_status' | 'wrong_event' | 'hash_mismatch' | 'not_found' | 'error'
  message: string
  ticket?: DigitalTicket | null
  first_used_at?: string
  checked_in_by?: string
}
