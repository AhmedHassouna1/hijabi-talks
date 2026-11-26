export type RecruitmentFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'phone'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'file'

export interface RecruitmentFieldOption {
  value: string
  label_ar: string
  label_en: string
}

export interface RecruitmentField {
  id: string
  key: string
  type: RecruitmentFieldType
  label_ar: string
  label_en: string
  placeholder_ar?: string
  placeholder_en?: string
  required: boolean
  options?: RecruitmentFieldOption[]
  order: number
}

export interface RecruitmentForm {
  id: number
  title_ar: string
  title_en: string
  description_ar: string | null
  description_en: string | null
  closed_message_ar: string | null
  closed_message_en: string | null
  is_open: boolean
  fields: RecruitmentField[]
  updated_at?: string
}

export type ApplicationStatus = 'pending' | 'under_review' | 'accepted' | 'rejected' | 'promoted'

export interface RecruitmentAttachment {
  original_name: string
  path: string
  url: string
  mime?: string
  size?: number
}

export interface RecruitmentApplication {
  id: number
  application_number: string
  recruitment_form_id: number
  applicant_name: string
  applicant_email: string
  applicant_phone: string | null
  answers: Record<string, any>
  attachments: Record<string, RecruitmentAttachment>
  status: ApplicationStatus
  status_label_ar?: string
  status_label_en?: string
  status_color?: string
  admin_notes: string | null
  reviewed_by?: { id: number; name: string } | null
  reviewed_at: string | null
  promoted_user_id: number | null
  created_at: string
}

export interface RecruitmentStats {
  total: number
  pending: number
  under_review: number
  accepted: number
  rejected: number
  promoted: number
}
