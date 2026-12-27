import React, { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CreditCard,
  Lock,
  ShieldCheck,
  Clock,
  Ticket,
  Heart,
  Mail,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Sparkles,
  Check,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Skeleton } from '../../components/common/Skeleton'
import { BrandLogo } from '../../components/common/BrandLogo'
import { checkoutService } from '../../api/checkout'
import { donationsService } from '../../api/donations'
import type { Booking } from '../../types/bookings'
import type { Donation } from '../../types/donation'

interface TestCardPreset {
  id: 'visa' | 'mastercard'
  labelKey: string
  number: string
  expiry: string
  cvc: string
}

const DEFAULT_PRESET: TestCardPreset = {
  id: 'visa',
  labelKey: 'mock_checkout.preset_visa',
  number: '4242 4242 4242 4242',
  expiry: '12 / 28',
  cvc: '123',
}

const TEST_CARD_PRESETS: TestCardPreset[] = [
  DEFAULT_PRESET,
  {
    id: 'mastercard',
    labelKey: 'mock_checkout.preset_mastercard',
    number: '5555 5555 5555 4444',
    expiry: '09 / 29',
    cvc: '456',
  },
]

function formatCurrency(amount: number, currency: string, language: string): string {
  try {
    return new Intl.NumberFormat(language === 'ar' ? 'ar-SA' : 'en-US', {
      style: 'currency',
      currency: currency || 'CAD',
      minimumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency || 'CAD'} ${Number(amount).toFixed(2)}`
  }
}

function formatCountdown(expiresAt: string): string | null {
  const diff = new Date(expiresAt).getTime() - Date.now()
  if (diff <= 0) return null
  const mins = Math.floor(diff / 60000)
  const secs = Math.floor((diff % 60000) / 1000)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export const MockStripeCheckoutView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id') || ''
  const checkoutType = searchParams.get('type') || 'booking'
  const bookingNumberParam = searchParams.get('booking_number') || ''
  const donationNumberParam = searchParams.get('donation_number') || ''
  const isDonation = checkoutType === 'donation'

  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackArrow = isRtl ? ArrowRight : ArrowLeft

  const [sessionLoading, setSessionLoading] = useState(true)
  const [sessionError, setSessionError] = useState<string | null>(null)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [donation, setDonation] = useState<Donation | null>(null)
  const [countdown, setCountdown] = useState<string | null>(null)

  const [selectedPreset, setSelectedPreset] = useState<'visa' | 'mastercard'>('visa')
  const [cardNumber, setCardNumber] = useState(DEFAULT_PRESET.number)
  const [cardExpiry, setCardExpiry] = useState(DEFAULT_PRESET.expiry)
  const [cardCvc, setCardCvc] = useState(DEFAULT_PRESET.cvc)
  const [cardholderName, setCardholderName] = useState('Test Customer')

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionId) {
      setSessionError(t('mock_checkout.invalid_session_desc'))
      setSessionLoading(false)
      return
    }

    let cancelled = false
    const loadSession = async () => {
      setSessionLoading(true)
      setSessionError(null)
      try {
        if (isDonation) {
          const data = await donationsService.verifySession(sessionId)
          if (cancelled) return
          setDonation(data)
          if (data.donor_name && !data.is_anonymous) {
            setCardholderName(data.donor_name)
          }
        } else {
          const data = await checkoutService.verifySession(sessionId, language)
          if (cancelled) return
          setBooking(data.booking)
          if (data.booking?.customer_name) {
            setCardholderName(data.booking.customer_name)
          }
        }
      } catch (err: unknown) {
        if (cancelled) return
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          t('mock_checkout.invalid_session_desc')
        setSessionError(message)
      } finally {
        if (!cancelled) {
          setSessionLoading(false)
        }
      }
    }

    loadSession()
    return () => {
      cancelled = true
    }
  }, [sessionId, isDonation, language, t])

  useEffect(() => {
    if (!booking?.expires_at) return
    setCountdown(formatCountdown(booking.expires_at))
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(booking.expires_at!))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [booking?.expires_at])

  const handleSelectPreset = (preset: TestCardPreset) => {
    setSelectedPreset(preset.id)
    setCardNumber(preset.number)
    setCardExpiry(preset.expiry)
    setCardCvc(preset.cvc)
  }

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sessionId) {
      setSubmitError(t('mock_checkout.invalid_session_desc'))
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      if (isDonation) {
        await donationsService.mockComplete(sessionId)
        navigate(`/donate/success?session_id=${sessionId}`)
      } else {
        await checkoutService.mockComplete(sessionId)
        navigate(`/checkout/success?session_id=${sessionId}`)
      }
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t('mock_checkout.payment_failed')
      setSubmitError(message)
      setSubmitting(false)
    }
  }

  const handleCancel = () => {
    const refNumber = isDonation
      ? donation?.donation_number || donationNumberParam
      : booking?.booking_number || bookingNumberParam

    if (isDonation) {
      navigate(`/donate/cancel?donation_number=${refNumber}`)
    } else {
      navigate(`/checkout/cancel?booking_number=${refNumber}`)
    }
  }

  const displayReference = isDonation
    ? donation?.donation_number || donationNumberParam
    : booking?.booking_number || bookingNumberParam

  const displayAmount = isDonation
    ? donation?.amount ?? 0
    : booking?.total_amount ?? 0

  const displayCurrency = isDonation
    ? donation?.currency || 'USD'
    : booking?.currency || 'USD'

  const displayEmail = isDonation
    ? donation?.donor_email
    : booking?.customer_email

  const formattedTotal = formatCurrency(displayAmount, displayCurrency, language)

  if (!sessionLoading && sessionError) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-slate-50/70">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 text-center space-y-5"
        >
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900">
              {t('mock_checkout.invalid_session_title')}
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              {sessionError}
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => navigate('/')}
            leftIcon={<BackArrow className="w-4 h-4" />}
            className="w-full"
          >
            {t('mock_checkout.back_home')}
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-slate-50 via-brand-50/20 to-slate-100 py-8 sm:py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="grid grid-cols-1 lg:grid-cols-12 bg-white rounded-[2rem] shadow-[0_24px_70px_-15px_rgba(15,23,42,0.14)] border border-slate-200/80 overflow-hidden"
        >
          {/* Left / Start Panel: Luxury Order Summary */}
          <aside className="lg:col-span-5 bg-gradient-to-br from-brand-950 via-[#4a0d22] to-slate-950 text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
            {/* Decorative ambient glow */}
            <div className="absolute -top-24 -end-24 w-64 h-64 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -start-24 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

            <div className="relative space-y-7">
              {/* Top brand + Sandbox pill */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <BrandLogo variant="horizontal-stroke" size="sm" className="h-9" />
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[11px] font-semibold">
                    <Sparkles className="w-3 h-3" />
                    {t('mock_checkout.sandbox_badge')}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center">
                    {isDonation ? (
                      <Heart className="w-4 h-4 text-brand-300" />
                    ) : (
                      <Ticket className="w-4 h-4 text-brand-300" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold tracking-tight text-white">
                      {isDonation
                        ? t('mock_checkout.donations_brand')
                        : t('mock_checkout.events_brand')}
                    </p>
                    <p className="text-[11px] text-brand-200/75">
                      {isDonation
                        ? t('mock_checkout.donation_summary')
                        : t('mock_checkout.order_summary')}
                    </p>
                  </div>
                </div>
              </div>

              {/* Total Amount Hero */}
              <div className="pt-2 pb-5 border-b border-white/10">
                <p className="text-xs font-medium text-brand-200/80 mb-1.5">
                  {t('mock_checkout.total_due')}
                </p>
                {sessionLoading ? (
                  <Skeleton className="h-11 w-44 bg-white/15" />
                ) : (
                  <div className="text-4xl sm:text-[2.6rem] font-extrabold tracking-tight text-white tabular-nums" dir="ltr">
                    <span className={isRtl ? 'block text-end' : 'block text-start'}>
                      {formattedTotal}
                    </span>
                  </div>
                )}

                {displayReference && (
                  <div className="mt-3 inline-flex items-center gap-2 text-xs text-brand-100/80 bg-white/10 px-3 py-1 rounded-lg font-mono">
                    <span className="text-brand-200/70 font-sans">
                      {t('mock_checkout.reference')}:
                    </span>
                    <span dir="ltr">{displayReference}</span>
                  </div>
                )}
              </div>

              {/* Line Items / Donation Info */}
              {sessionLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 w-full bg-white/10 rounded-xl" />
                  <Skeleton className="h-14 w-full bg-white/10 rounded-xl" />
                </div>
              ) : isDonation && donation ? (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white">
                        {t('mock_checkout.general_donation')}
                      </span>
                      <span className="text-sm font-bold text-brand-200 tabular-nums" dir="ltr">
                        {formattedTotal}
                      </span>
                    </div>
                    <p className="text-xs text-brand-200/70">
                      {donation.is_anonymous
                        ? t('mock_checkout.anonymous_donor')
                        : donation.donor_name}
                    </p>
                  </div>
                </div>
              ) : booking ? (
                <div className="space-y-3">
                  {booking.event && (
                    <p className="text-sm font-semibold text-brand-100">
                      {language === 'ar'
                        ? booking.event.title_ar || booking.event.title
                        : booking.event.title_en || booking.event.title}
                    </p>
                  )}

                  <div className="space-y-2.5 max-h-52 overflow-y-auto pe-1">
                    {booking.items?.map((item) => {
                      const tierTitle =
                        language === 'ar'
                          ? item.ticket_tier?.name_ar || item.tier_name || item.ticket_tier?.name
                          : item.ticket_tier?.name_en || item.tier_name || item.ticket_tier?.name
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/5 border border-white/10"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {tierTitle}
                            </p>
                            <p className="text-xs text-brand-200/70">
                              {item.quantity} × {formatCurrency(item.unit_price, displayCurrency, language)}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-white shrink-0 tabular-nums" dir="ltr">
                            {formatCurrency(item.subtotal, displayCurrency, language)}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  {countdown && (
                    <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-400/10 border border-amber-300/20 text-xs text-amber-100">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-300" />
                        {t('mock_checkout.hold_expires_in')}
                      </span>
                      <span className="font-mono font-bold text-amber-200 tabular-nums" dir="ltr">
                        {countdown}
                      </span>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {/* Footer note in summary */}
            <div className="relative mt-8 pt-5 border-t border-white/10 space-y-2 text-xs text-brand-200/75">
              {displayEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-brand-300 shrink-0" />
                  <span className="truncate">
                    {t('mock_checkout.receipt_email')}: <strong className="text-white font-medium">{displayEmail}</strong>
                  </span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[11px] text-brand-200/60">
                <Lock className="w-3 h-3 shrink-0" />
                <span>{t('mock_checkout.encrypted_note')}</span>
              </div>
            </div>
          </aside>

          {/* Right / End Panel: Stripe-Inspired Payment Form */}
          <section className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between bg-white">
            <form onSubmit={handlePay} className="space-y-6">
              {/* Form Header + Card Brand Badges */}
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {t('mock_checkout.payment_details')}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    {t('mock_checkout.payment_subtitle')}
                  </p>
                </div>

                {/* Clean Card Network Badges */}
                <div className="flex items-center gap-1.5" dir="ltr">
                  <span className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-extrabold tracking-wider text-blue-900">
                    VISA
                  </span>
                  <span className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 flex items-center gap-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/90 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90 -ms-1 inline-block" />
                  </span>
                  <span className="px-2 py-1 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-bold tracking-tight text-sky-700">
                    AMEX
                  </span>
                </div>
              </div>

              {/* Quick Test Card Presets */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {t('mock_checkout.test_presets_label')}
                </p>
                <div className="flex flex-wrap gap-2">
                  {TEST_CARD_PRESETS.map((preset) => {
                    const active = selectedPreset === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectPreset(preset)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          active
                            ? 'bg-brand-50 border-brand-300 text-brand-800 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5 text-brand-700" />}
                        <span>{t(preset.labelKey)}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {submitError && (
                <div className="p-3.5 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Grouped Stripe-Style Card Fields */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('mock_checkout.card_info')}
                  </label>
                  <div className="rounded-2xl border border-slate-300 overflow-hidden bg-white shadow-xs focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-500/15 transition-all">
                    <div className="relative border-b border-slate-200">
                      <input
                        type="text"
                        dir="ltr"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        aria-label={t('mock_checkout.card_number')}
                        className="w-full px-4 py-3 pe-11 text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                        required
                      />
                      <CreditCard className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto right-3.5 pointer-events-none" />
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-slate-200" dir="ltr">
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder={t('mock_checkout.expiry')}
                        aria-label={t('mock_checkout.expiry')}
                        className="w-full px-4 py-3 text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                        required
                      />
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder={t('mock_checkout.cvc')}
                        aria-label={t('mock_checkout.cvc')}
                        className="w-full px-4 py-3 text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Cardholder Name */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('mock_checkout.cardholder_name')}
                  </label>
                  <input
                    type="text"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder={t('mock_checkout.cardholder_placeholder')}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300 text-sm font-medium text-slate-800 placeholder:text-slate-400 shadow-xs focus:outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/15 transition-all"
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 space-y-3">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={submitting}
                  disabled={submitting || sessionLoading}
                  leftIcon={<ShieldCheck className="w-5 h-5" />}
                  className="w-full rounded-2xl font-bold shadow-lg shadow-brand-900/20"
                >
                  {submitting
                    ? t('mock_checkout.processing')
                    : `${t('mock_checkout.pay_now')} ${!sessionLoading ? formattedTotal : ''}`.trim()}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors py-1 cursor-pointer disabled:opacity-50"
                  >
                    <BackArrow className="w-3.5 h-3.5" />
                    <span>{t('mock_checkout.cancel_return')}</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Footer Stripe Branding */}
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-400 flex-wrap">
              <span className="inline-flex items-center gap-1">
                {t('mock_checkout.powered_by')}
                <strong className="font-extrabold text-emerald-700 tracking-tight text-xs">
                  Zeffy
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                {t('mock_checkout.sandbox_badge')}
              </span>
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  )
}
