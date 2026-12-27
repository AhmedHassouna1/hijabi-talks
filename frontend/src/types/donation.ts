export type DonationStatus = 'pending' | 'completed' | 'failed' | 'refunded'

export interface DonationConfig {
  enabled: boolean
  provider?: string
  receipt_provider?: string
  zeffy_donation_form_url?: string | null
  currency: string
  min_amount: number
  max_amount: number
  preset_amounts: number[]
}

export interface Donation {
  id: number
  donation_number: string
  donor_name: string
  donor_email?: string
  donor_phone?: string | null
  is_anonymous: boolean
  message: string | null
  amount: number
  currency: string
  payment_method: string
  provider?: string
  external_transaction_id?: string | null
  receipt_provider?: string
  status: DonationStatus
  status_label_ar?: string
  status_label_en?: string
  status_color?: string
  stripe_session_id?: string | null
  stripe_payment_intent_id?: string | null
  receipt_sent_at?: string | null
  completed_at: string | null
  created_at: string
}

export interface DonationCheckoutPayload {
  donor_name: string
  donor_email: string
  donor_phone?: string
  is_anonymous?: boolean
  message?: string
  amount: number
  currency?: string
  idempotency_key?: string
}

export interface DonationCheckoutResponse {
  donation: Donation
  session_id: string
  checkout_url: string
}

export interface DonationStats {
  total_amount: number
  completed_count: number
  pending_count: number
  failed_count: number
  average_amount: number
  this_month_amount: number
  unique_donors_count: number
}
