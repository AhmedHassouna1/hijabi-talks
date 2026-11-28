import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  UserPlus,
  Lock,
  CheckCircle2,
  Calendar,
  Home,
  Upload,
  Send,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Select } from '../../components/common/Select'
import { recruitmentService } from '../../api/recruitment'
import type { RecruitmentApplication, RecruitmentField, RecruitmentForm } from '../../types/recruitment'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Alert } from '../../components/common/Alert'
import { Skeleton } from '../../components/common/Skeleton'

export const JoinTeamView: React.FC = () => {
  const { t, language } = useLanguage()
  const isAr = language === 'ar'

  const [form, setForm] = useState<RecruitmentForm | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [applicantName, setApplicantName] = useState('')
  const [applicantEmail, setApplicantEmail] = useState('')
  const [applicantPhone, setApplicantPhone] = useState('')
  const [answers, setAnswers] = useState<Record<string, any>>({})
  const [files, setFiles] = useState<Record<string, File>>({})

  const [submitting, setSubmitting] = useState(false)
  const [submittedApp, setSubmittedApp] = useState<RecruitmentApplication | null>(null)

  useEffect(() => {
    let active = true
    recruitmentService
      .getPublicForm()
      .then((data) => {
        if (active) setForm(data)
      })
      .catch((err: any) => {
        if (active) setError(err.response?.data?.message || t('states.error'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [t])

  const handleAnswerChange = (key: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
  }

  const handleFileChange = (key: string, file: File | null) => {
    setFiles((prev) => {
      const next = { ...prev }
      if (file) {
        next[key] = file
      } else {
        delete next[key]
      }
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!applicantName.trim() || !applicantEmail.trim()) {
      setError(t('recruitment.validation_required'))
      return
    }

    setSubmitting(true)
    try {
      const created = await recruitmentService.submitApplication({
        applicant_name: applicantName.trim(),
        applicant_email: applicantEmail.trim(),
        applicant_phone: applicantPhone.trim() || undefined,
        answers,
        files,
      })
      setSubmittedApp(created)
    } catch (err: any) {
      setError(err.response?.data?.message || t('states.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const renderField = (field: RecruitmentField) => {
    const label = isAr ? field.label_ar : field.label_en
    const placeholder = isAr ? field.placeholder_ar : field.placeholder_en

    switch (field.type) {
      case 'textarea':
        return (
          <Textarea
            key={field.id}
            required={field.required}
            rows={4}
            label={`${label}${field.required ? ' *' : ''}`}
            placeholder={placeholder || ''}
            value={answers[field.key] || ''}
            onChange={(e) => handleAnswerChange(field.key, e.target.value)}
          />
        )

      case 'select':
        return (
          <div key={field.id} className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <Select
              required={field.required}
              value={answers[field.key] || ''}
              onChange={(e) => handleAnswerChange(field.key, e.target.value)}
              placeholder={placeholder || t('recruitment.select_option')}
              options={[
                { value: '', label: placeholder || t('recruitment.select_option') },
                ...(field.options || []).map((opt) => ({
                  value: opt.value,
                  label: isAr ? opt.label_ar : opt.label_en,
                })),
              ]}
            />
          </div>
        )

      case 'radio':
        return (
          <div key={field.id} className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(field.options || []).map((opt) => {
                const selected = answers[field.key] === opt.value
                return (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                      selected
                        ? 'border-brand-700 bg-brand-50/70 text-brand-900'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`field_${field.key}`}
                      value={opt.value}
                      required={field.required}
                      checked={selected}
                      onChange={() => handleAnswerChange(field.key, opt.value)}
                      className="text-brand-800 focus:ring-brand-700"
                    />
                    <span className="text-sm">{isAr ? opt.label_ar : opt.label_en}</span>
                  </label>
                )
              })}
            </div>
          </div>
        )

      case 'checkbox':
        return (
          <label key={field.id} className="flex items-center gap-3 cursor-pointer select-none pt-1">
            <input
              type="checkbox"
              required={field.required}
              checked={Boolean(answers[field.key])}
              onChange={(e) => handleAnswerChange(field.key, e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-brand-800 focus:ring-brand-700"
            />
            <span className="text-sm text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </span>
          </label>
        )

      case 'file':
        return (
          <div key={field.id} className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100/70 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5 text-sm text-slate-600 truncate">
                <Upload className="w-4 h-4 text-brand-700 shrink-0" />
                <span className="truncate">
                  {files[field.key]?.name || t('recruitment.file_hint')}
                </span>
              </div>
              <input
                type="file"
                required={field.required && !files[field.key]}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(e) => handleFileChange(field.key, e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>
        )

      default:
        return (
          <Input
            key={field.id}
            type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
            required={field.required}
            label={`${label}${field.required ? ' *' : ''}`}
            placeholder={placeholder || ''}
            value={answers[field.key] || ''}
            onChange={(e) => handleAnswerChange(field.key, e.target.value)}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/60 via-white to-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {loading ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-5">
            <Skeleton className="h-8 w-1/2 mx-auto" />
            <Skeleton className="h-4 w-2/3 mx-auto" />
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        ) : !form ? (
          <Alert variant="error" title={t('states.error')}>
            {error || t('states.error')}
          </Alert>
        ) : submittedApp ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-10 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
              {t('recruitment.success_title')}
            </h1>
            <p className="text-sm text-slate-600 mb-6">{t('recruitment.success_subtitle')}</p>

            <div className="inline-block bg-brand-50 border border-brand-200/80 rounded-2xl px-6 py-3 mb-7">
              <div className="text-xs text-brand-700 mb-1">{t('recruitment.reference')}</div>
              <div className="font-mono font-bold text-lg text-brand-900">
                {submittedApp.application_number}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/">
                <Button variant="primary">
                  <Home className="w-4 h-4 me-2" />
                  <span>{t('recruitment.back_home')}</span>
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  setSubmittedApp(null)
                  setAnswers({})
                  setFiles({})
                }}
              >
                {t('recruitment.apply_another')}
              </Button>
            </div>
          </motion.div>
        ) : !form.is_open ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 sm:p-10 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-5">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mb-3">
              {t('recruitment.closed_title')}
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto mb-7 leading-relaxed">
              {(isAr ? form.closed_message_ar : form.closed_message_en) ||
                t('recruitment.closed_title')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link to="/events">
                <Button variant="primary">
                  <Calendar className="w-4 h-4 me-2" />
                  <span>{t('recruitment.browse_events')}</span>
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline">
                  <Home className="w-4 h-4 me-2" />
                  <span>{t('recruitment.back_home')}</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >

            <div className="text-center">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold mb-4">
                <UserPlus className="w-4 h-4" />
                <span>{t('recruitment.badge')}</span>
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
                {isAr ? form.title_ar : form.title_en}
              </h1>
              {(isAr ? form.description_ar : form.description_en) && (
                <p className="text-slate-600 text-base max-w-xl mx-auto leading-relaxed">
                  {isAr ? form.description_ar : form.description_en}
                </p>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 sm:p-8 space-y-6"
            >
              {error && (
                <Alert variant="error" title={t('states.error')}>
                  {error}
                </Alert>
              )}

              <div className="space-y-4">
                <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">
                  {t('recruitment.applicant_info')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    required
                    label={`${t('recruitment.full_name')} *`}
                    placeholder={t('recruitment.full_name_placeholder')}
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                  />
                  <Input
                    required
                    type="email"
                    label={`${t('recruitment.email')} *`}
                    placeholder={t('recruitment.email_placeholder')}
                    value={applicantEmail}
                    onChange={(e) => setApplicantEmail(e.target.value)}
                  />
                </div>
                <Input
                  type="tel"
                  label={t('recruitment.phone')}
                  placeholder={t('recruitment.phone_placeholder')}
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                />
              </div>

              {form.fields.length > 0 && (
                <div className="space-y-5 pt-2 border-t border-slate-100">
                  <h2 className="text-sm font-bold text-slate-900">
                    {t('recruitment.questions_title')}
                  </h2>
                  {form.fields.map((field) => renderField(field))}
                </div>
              )}

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full rounded-2xl py-3.5 text-base font-bold bg-brand-800 hover:bg-brand-900"
                >
                  <Send className="w-4 h-4 me-2" />
                  <span>{submitting ? t('recruitment.submitting') : t('recruitment.submit')}</span>
                </Button>
              </div>
            </form>
          </motion.div>
        )}
      </div>
    </div>
  )
}
