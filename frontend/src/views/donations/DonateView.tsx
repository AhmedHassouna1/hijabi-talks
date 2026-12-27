import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HeartHandshake,
  ShieldCheck,
  Users,
  GraduationCap,
  Mic,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { donationsService } from '../../api/donations'
import type { DonationConfig } from '../../types/donation'
import { Button } from '../../components/common/Button'
import { BrandLogo } from '../../components/common/BrandLogo'
import { Input } from '../../components/common/Input'
import { Textarea } from '../../components/common/Textarea'
import { Alert } from '../../components/common/Alert'
import { Skeleton } from '../../components/common/Skeleton'
import { ZeffyEmbedFrame } from '../../components/common/ZeffyEmbedFrame'

export const DonateView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const navigate = useNavigate()

  const [config, setConfig] = useState<DonationConfig | null>(null)
  const [loadingConfig, setLoadingConfig] = useState(true)
  const [selectedPreset, setSelectedPreset] = useState<number | null>(50)
  const [customAmount, setCustomAmount] = useState<string>('')
  const [donorName, setDonorName] = useState('')
  const [donorEmail, setDonorEmail] = useState('')
  const [donorPhone, setDonorPhone] = useState('')
  const [isAnonymous, setIsAnonymous] = useState(false)
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    donationsService
      .getConfig()
      .then((data) => {
        if (!active) return
        setConfig(data)
        if (data.preset_amounts.length > 0 && !data.preset_amounts.includes(50)) {
          setSelectedPreset(data.preset_amounts[0] ?? null)
        }
      })
      .catch(() => {
        if (active) {
          setConfig({
            enabled: true,
            provider: 'zeffy',
            receipt_provider: 'zeffy',
            zeffy_donation_form_url: null,
            currency: 'CAD',
            min_amount: 1,
            max_amount: 50000,
            preset_amounts: [10, 25, 50, 100, 250],
          })
        }
      })
      .finally(() => {
        if (active) setLoadingConfig(false)
      })
    return () => {
      active = false
    }
  }, [])

  const effectiveAmount = selectedPreset !== null ? selectedPreset : Number(customAmount || 0)

  const handlePresetSelect = (amount: number) => {
    setSelectedPreset(amount)
    setCustomAmount('')
    setError(null)
  }

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedPreset(null)
    setCustomAmount(e.target.value)
    setError(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const min = config?.min_amount ?? 1
    const max = config?.max_amount ?? 50000

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < min || effectiveAmount > max) {
      setError(
        t('donations.validation_amount')
          .replace('{{min}}', String(min))
          .replace('{{max}}', String(max))
      )
      return
    }

    if (!donorName.trim() || !donorEmail.trim()) {
      setError(t('donations.validation_required'))
      return
    }

    setSubmitting(true)
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? `don_${crypto.randomUUID()}`
          : `don_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`

      const res = await donationsService.initiateCheckout({
        donor_name: donorName.trim(),
        donor_email: donorEmail.trim(),
        donor_phone: donorPhone.trim() || undefined,
        is_anonymous: isAnonymous,
        message: message.trim() || undefined,
        amount: effectiveAmount,
        currency: config?.currency ?? 'CAD',
        idempotency_key: idempotencyKey,
      })

      if (res.checkout_url.startsWith('http')) {
        const parsed = new URL(res.checkout_url)
        if (parsed.origin === window.location.origin) {
          navigate(`${parsed.pathname}${parsed.search}`)
        } else {
          window.location.href = res.checkout_url
        }
      } else {
        navigate(res.checkout_url)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || t('states.error'))
      setSubmitting(false)
    }
  }

  const DirectionalArrow = isRtl ? ArrowLeft : ArrowRight

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-50/70 via-white to-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-semibold mb-4">
            <HeartHandshake className="w-4 h-4" />
            <span>{t('donations.badge')}</span>
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            {t('donations.title')}
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            {t('donations.subtitle')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="lg:col-span-7 bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 sm:p-8"
          >
            {config?.provider === 'zeffy' && config?.zeffy_donation_form_url ? (
              <div className="space-y-4">
                <ZeffyEmbedFrame
                  formUrl={config.zeffy_donation_form_url}
                  title="Zeffy Donation Form"
                />
                <p className="text-xs text-slate-500 text-center">
                  {t('zeffy.tax_receipt_note')}
                </p>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="error" title={t('states.error')}>
                  {error}
                </Alert>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-900 mb-3">
                  {t('donations.choose_amount')}
                </label>

                {loadingConfig ? (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Skeleton key={i} className="h-12 rounded-xl" />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                    {(config?.preset_amounts ?? [10, 25, 50, 100, 250]).map((amt) => {
                      const active = selectedPreset === amt
                      return (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => handlePresetSelect(amt)}
                          className={`py-3 px-4 rounded-xl font-bold text-sm transition-all border ${
                            active
                              ? 'bg-brand-800 text-white border-brand-800 shadow-md shadow-brand-900/15 scale-[1.02]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-brand-300 hover:bg-brand-50/50'
                          }`}
                        >
                          ${amt}
                        </button>
                      )
                    })}
                  </div>
                )}

                <div className="mt-4">
                  <Input
                    type="number"
                    min={config?.min_amount ?? 1}
                    max={config?.max_amount ?? 50000}
                    step="0.01"
                    label={t('donations.custom_amount')}
                    placeholder={t('donations.custom_placeholder')}
                    value={customAmount}
                    onChange={handleCustomChange}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-4">
                <h2 className="text-sm font-bold text-slate-900">
                  {t('donations.donor_info')}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    required
                    label={t('donations.donor_name')}
                    placeholder={t('donations.donor_name_placeholder')}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                  />
                  <Input
                    required
                    type="email"
                    label={t('donations.donor_email')}
                    placeholder={t('donations.donor_email_placeholder')}
                    value={donorEmail}
                    onChange={(e) => setDonorEmail(e.target.value)}
                  />
                </div>

                <Input
                  type="tel"
                  label={t('donations.donor_phone')}
                  placeholder={t('donations.donor_phone_placeholder')}
                  value={donorPhone}
                  onChange={(e) => setDonorPhone(e.target.value)}
                />

                <Textarea
                  rows={3}
                  label={t('donations.message')}
                  placeholder={t('donations.message_placeholder')}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />

                <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-brand-800 focus:ring-brand-700"
                  />
                  <span className="text-sm text-slate-600">{t('donations.is_anonymous')}</span>
                </label>
              </div>

              <div className="pt-2 space-y-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={submitting}
                  className="w-full rounded-2xl py-3.5 text-base font-bold shadow-lg shadow-brand-700/20"
                >
                  <span>
                    {submitting
                      ? t('donations.submitting')
                      : `${t('donations.submit')} ($${effectiveAmount > 0 ? effectiveAmount.toFixed(2) : '0.00'})`}
                  </span>
                  <DirectionalArrow className="w-4 h-4 ms-2" />
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 text-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('donations.secure_note')}</span>
                </p>
              </div>
            </form>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="mb-4">
                <BrandLogo variant="horizontal-stroke" size="sm" className="h-9" />
              </div>
              <h2 className="text-xl font-bold mb-6">{t('donations.impact_title')}</h2>

              <div className="space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-white/10 text-brand-300 shrink-0">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white">
                      {t('donations.impact_1_title')}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {t('donations.impact_1_desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-white/10 text-brand-300 shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white">
                      {t('donations.impact_2_title')}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {t('donations.impact_2_desc')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 rounded-xl bg-white/10 text-brand-300 shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white">
                      {t('donations.impact_3_title')}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {t('donations.impact_3_desc')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
