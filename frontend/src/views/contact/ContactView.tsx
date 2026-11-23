import React, { useEffect, useState, useCallback } from 'react'
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Share2,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useToast } from '../../components/common/Toast'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Skeleton } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { cmsService } from '../../api/cms'
import type { ContactInfoData, ContactFormPayload } from '../../types/cms'

export const ContactView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [contactData, setContactData] = useState<ContactInfoData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const [formData, setFormData] = useState<ContactFormPayload>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const data = await cmsService.getContactInfo(language)
      setContactData(data)
    } catch {
      // Fallback defaults
    } finally {
      setLoading(false)
    }
  }, [language])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFieldErrors({})
    setSubmitting(true)

    try {
      await cmsService.submitContact(formData)
      toast.success(t('cms.contact.send_success'))
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
      })
    } catch (err: any) {
      if (err.errors) {
        setFieldErrors(err.errors)
      }
      toast.error(err.message || t('cms.contact.send_error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-12 py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-4 text-center max-w-xl mx-auto">
          <Skeleton className="h-8 w-32 mx-auto rounded-full" />
          <Skeleton className="h-12 w-3/4 mx-auto rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-96 lg:col-span-2 rounded-3xl" />
        </div>
      </div>
    )
  }

  const info = contactData?.contact_info || {}
  const socials = contactData?.social_links || {}

  return (
    <div className="space-y-16 pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
      {/* 1. Header */}
      <section className="text-center space-y-3 max-w-2xl mx-auto">
        <FadeIn delay={0.1}>
          <Badge variant="info">
            {t('cms.contact.page_title')}
          </Badge>
        </FadeIn>
        <FadeIn delay={0.2}>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
            {isRtl ? 'يسعدنا تواصلك معنا دائماً' : 'We Would Love to Hear from You'}
          </h1>
        </FadeIn>
        <FadeIn delay={0.3}>
          <p className="text-slate-600 text-sm sm:text-base">
            {t('cms.contact.page_subtitle')}
          </p>
        </FadeIn>
      </section>

      {/* 2. Main Grid: Contact Info + Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Contact Info Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-6">
            <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
              {t('cms.contact.info_title')}
            </h3>

            <div className="space-y-5 text-sm">
              {/* Email */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">{isRtl ? 'البريد الإلكتروني' : 'Email Address'}</div>
                  <a
                    href={`mailto:${info.email || 'contact@hijabitalks.com'}`}
                    className="font-semibold text-slate-800 hover:text-primary-600 transition-colors"
                  >
                    {info.email || 'contact@hijabitalks.com'}
                  </a>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-secondary-50 text-secondary-600 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">{isRtl ? 'رقم الهاتف' : 'Phone'}</div>
                  <a
                    href={`tel:${info.phone || '+966501234567'}`}
                    dir="ltr"
                    className="font-semibold text-slate-800 hover:text-secondary-600 transition-colors"
                  >
                    {info.phone || '+966 50 123 4567'}
                  </a>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">{isRtl ? 'المقر' : 'Location'}</div>
                  <div className="font-semibold text-slate-800">
                    {info.location || (isRtl ? 'الرياض، المملكة العربية السعودية' : 'Riyadh, Saudi Arabia')}
                  </div>
                </div>
              </div>

              {/* Working Hours */}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400 font-medium">{isRtl ? 'ساعات العمل' : 'Working Hours'}</div>
                  <div className="font-semibold text-slate-800">
                    {info.working_hours || (isRtl ? 'الأحد - الخميس: 9 ص - 5 م' : 'Sun - Thu: 9 AM - 5 PM')}
                  </div>
                </div>
              </div>
            </div>

            {/* Social Links */}
            <div className="border-t border-slate-100 pt-6 space-y-3">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-primary-600" />
                <span>{isRtl ? 'تابعينا على المنصات' : 'Follow Our Channels'}</span>
              </div>
              <div className="flex items-center gap-3">
                {socials.instagram && (
                  <a
                    href={socials.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-600 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-100"
                  >
                    <span>Instagram</span>
                  </a>
                )}
                {socials.twitter && (
                  <a
                    href={socials.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 hover:text-slate-900 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-100"
                  >
                    <span>X (Twitter)</span>
                  </a>
                )}
                {socials.linkedin && (
                  <a
                    href={socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-sky-50 hover:text-sky-600 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-100"
                  >
                    <span>LinkedIn</span>
                  </a>
                )}
                {socials.youtube && (
                  <a
                    href={socials.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-100"
                  >
                    <span>YouTube</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form Column */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-10 shadow-sm space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">{t('cms.contact.form_title')}</h3>
              <p className="text-slate-500 text-sm mt-1">{t('cms.contact.form_subtitle')}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  label={t('cms.contact.name_label')}
                  placeholder={t('cms.contact.name_placeholder')}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  error={fieldErrors.name?.[0]}
                  required
                />

                <Input
                  label={t('cms.contact.email_label')}
                  type="email"
                  placeholder={t('cms.contact.email_placeholder')}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  error={fieldErrors.email?.[0]}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  label={t('cms.contact.phone_label')}
                  placeholder={t('cms.contact.phone_placeholder')}
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  error={fieldErrors.phone?.[0]}
                />

                <Input
                  label={t('cms.contact.subject_label')}
                  placeholder={t('cms.contact.subject_placeholder')}
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  error={fieldErrors.subject?.[0]}
                  required
                />
              </div>

              <Textarea
                label={t('cms.contact.message_label')}
                placeholder={t('cms.contact.message_placeholder')}
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                error={fieldErrors.message?.[0]}
                required
              />

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={submitting}
                className="w-full sm:w-auto rounded-xl px-8"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? t('cms.contact.sending') : t('cms.contact.send_button')}</span>
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
