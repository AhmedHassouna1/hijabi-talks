export type PaymentStatusType = 'pending' | 'succeeded' | 'failed' | 'refunded'

export interface Payment {
  id: number
  booking_id: number
  booking_number?: string
  customer_name?: string
  customer_email?: string
  amount: number
  currency: string
  status: PaymentStatusType
  status_label: string
  status_color: string
  payment_method: string
  provider?: string
  external_transaction_id?: string | null
  stripe_session_id?: string
  stripe_payment_intent_id?: string
  created_at: string
}

export interface PaymentStats {
  total_revenue: number
  succeeded_count: number
  pending_count: number
  failed_count: number
  refunded_count: number
}

export interface CheckoutSessionResponse {
  session_id: string
  checkout_url: string
  amount: number
  currency: string
  booking_number: string
}
