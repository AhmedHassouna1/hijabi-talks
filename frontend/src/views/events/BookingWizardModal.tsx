import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  Ticket,
  User,
  CheckCircle2,
  AlertCircle,
  Plus,
  Minus,
  ArrowRight,
  ArrowLeft,
  Clock,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Input } from '../../components/common/Input'
import { bookingsService } from '../../api/bookings'
import type { Event } from '../../types/events'
import type { TicketTier, Booking } from '../../types/bookings'

interface BookingWizardModalProps {
  isOpen: boolean
  onClose: () => void
  event: Event
  tiers: TicketTier[]
  onSuccess: (booking: Booking) => void
}

export const BookingWizardModal: React.FC<BookingWizardModalProps> = ({
  isOpen,
  onClose,
  event,
  tiers,
  onSuccess,
}) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const NextArrow = isRtl ? ArrowLeft : ArrowRight
  const PrevArrow = isRtl ? ArrowRight : ArrowLeft

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [quantities, setQuantities] = useState<Record<number, number>>({})
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  // Calculations
  const totalQuantity = Object.values(quantities).reduce((acc, q) => acc + q, 0)
  const totalAmount = Object.entries(quantities).reduce((acc, [tierId, q]) => {
    const tier = tiers.find((t) => t.id === Number(tierId))
    return acc + (tier ? tier.price * q : 0)
  }, 0)

  const handleQuantityChange = (tierId: number, delta: number) => {
    const tier = tiers.find((t) => t.id === tierId)
    if (!tier) return

    const current = quantities[tierId] || 0
    const next = current + delta
    const maxAllowed = Math.min(tier.max_per_order, tier.remaining_capacity)

    if (next < 0) return
    if (next > maxAllowed) return

    setQuantities((prev) => ({
      ...prev,
      [tierId]: next,
    }))
  }

  const handleStep1Next = () => {
    if (totalQuantity === 0) {
      setError(isRtl ? 'يرجى اختيار تذكرة واحدة على الأقل للمتابعة.' : 'Please select at least one ticket to continue.')
      return
    }
    setError(null)
    setStep(2)
  }

  const handleStep2Next = () => {
    if (!customerName.trim() || customerName.trim().length < 3) {
      setError(isRtl ? 'يرجى إدخال اسم كامل صحيح (3 أحرف على الأقل).' : 'Please enter a valid full name.')
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!customerEmail.trim() || !emailRegex.test(customerEmail)) {
      setError(isRtl ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.')
      return
    }
    setError(null)
    setStep(3)
  }

  const handleSubmitBooking = async () => {
    setLoading(true)
    setError(null)

    try {
      const items = Object.entries(quantities)
        .filter(([_, q]) => q > 0)
        .map(([tierId, quantity]) => ({
          ticket_tier_id: Number(tierId),
          quantity,
        }))

      const booking = await bookingsService.createBooking(
        {
          event_id: event.id,
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          customer_phone: customerPhone.trim() || undefined,
          notes: notes.trim() || undefined,
          currency: 'USD',
          items,
        },
        language
      )

      onSuccess(booking)
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || t('states.error')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8"
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-rose-950 p-6 text-white relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-md">
                <Ticket className="w-5 h-5 text-rose-200" />
              </div>
              <div>
                <h3 className="text-lg font-bold">{t('booking.title')}</h3>
                <p className="text-xs text-rose-200 line-clamp-1">{event.title}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm"
            >
              ✕
            </button>
          </div>

          {/* Stepper Progress */}
          <div className="grid grid-cols-3 gap-2 mt-6">
            <div
              className={`h-1.5 rounded-full transition-all ${
                step >= 1 ? 'bg-amber-400' : 'bg-white/20'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-all ${
                step >= 2 ? 'bg-amber-400' : 'bg-white/20'
              }`}
            />
            <div
              className={`h-1.5 rounded-full transition-all ${
                step >= 3 ? 'bg-amber-400' : 'bg-white/20'
              }`}
            />
          </div>

          <div className="flex justify-between text-[11px] text-rose-200 mt-2 font-medium">
            <span className={step === 1 ? 'text-amber-300 font-bold' : ''}>{t('booking.step_1')}</span>
            <span className={step === 2 ? 'text-amber-300 font-bold' : ''}>{t('booking.step_2')}</span>
            <span className={step === 3 ? 'text-amber-300 font-bold' : ''}>{t('booking.step_3')}</span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-start gap-3"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
              <div>{error}</div>
            </motion.div>
          )}

          {/* Step 1: Select Tiers */}
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>{t('booking.available_tiers')}</span>
              </h4>

              {tiers.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm bg-slate-50 rounded-2xl">
                  {t('booking.no_tiers')}
                </div>
              ) : (
                <div className="space-y-3">
                  {tiers.map((tier) => {
                    const qty = quantities[tier.id] || 0
                    const isSoldOut = tier.is_sold_out || tier.remaining_capacity <= 0
                    const isLimited = !isSoldOut && tier.remaining_capacity <= 5

                    return (
                      <div
                        key={tier.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          qty > 0
                            ? 'border-rose-300 bg-rose-50/40 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-sm sm:text-base">
                                {tier.name}
                              </span>
                              {isSoldOut ? (
                                <Badge variant="error">
                                  {t('booking.sold_out')}
                                </Badge>
                              ) : isLimited ? (
                                <Badge variant="warning">
                                  {tier.remaining_capacity} {t('booking.remaining_seats')}
                                </Badge>
                              ) : (
                                <Badge variant="success">
                                  {tier.remaining_capacity} {t('booking.remaining_seats')}
                                </Badge>
                              )}
                            </div>
                            {tier.description && (
                              <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                                {tier.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                            <div className="text-end">
                              <div className="text-base sm:text-lg font-black text-rose-700">
                                {tier.price === 0 ? t('booking.free') : `$${tier.price}`}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {isRtl ? `الحد الأقصى: ${tier.max_per_order}` : `Max: ${tier.max_per_order}`}
                              </div>
                            </div>

                            {/* Quantity Selector */}
                            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl">
                              <button
                                type="button"
                                disabled={qty <= 0}
                                onClick={() => handleQuantityChange(tier.id, -1)}
                                className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center font-bold text-slate-800 text-sm">
                                {qty}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  isSoldOut ||
                                  qty >= Math.min(tier.max_per_order, tier.remaining_capacity)
                                }
                                onClick={() => handleQuantityChange(tier.id, 1)}
                                className="w-7 h-7 rounded-lg bg-white shadow-xs flex items-center justify-center text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Customer Contact Info */}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-rose-600" />
                <span>{t('booking.step_2')}</span>
              </h4>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('booking.customer_name')} *
                  </label>
                  <Input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={isRtl ? 'مثال: سارة أحمد' : 'e.g. Sarah Ahmed'}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('booking.customer_email')} *
                  </label>
                  <Input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="example@mail.com"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('booking.customer_phone')}
                  </label>
                  <Input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+966 5X XXX XXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('booking.notes')}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={isRtl ? 'أي متطلبات أو استفسارات خاصة...' : 'Any special requests or inquiries...'}
                    className="w-full rounded-2xl border border-slate-200 p-3 text-sm focus:border-rose-500 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Review & Summary */}
          {step === 3 && (
            <div className="space-y-4">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t('booking.order_summary')}</span>
              </h4>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">{t('events.title')}:</span>
                  <span className="font-bold text-slate-800 text-end">{event.title}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">{t('booking.customer_name')}:</span>
                  <span className="font-bold text-slate-800">{customerName}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">{t('booking.customer_email')}:</span>
                  <span className="font-bold text-slate-800">{customerEmail}</span>
                </div>

                {/* Tiers List */}
                <div className="pt-2 space-y-2">
                  <div className="font-semibold text-slate-600 text-xs">
                    {t('booking.total_tickets')}:
                  </div>
                  {Object.entries(quantities)
                    .filter(([_, q]) => q > 0)
                    .map(([tierId, qty]) => {
                      const tier = tiers.find((t) => t.id === Number(tierId))
                      if (!tier) return null
                      return (
                        <div key={tierId} className="flex justify-between items-center text-xs">
                          <span>
                            {tier.name} × {qty}
                          </span>
                          <span className="font-bold text-slate-800">
                            ${(tier.price * qty).toFixed(2)}
                          </span>
                        </div>
                      )
                    })}
                </div>
              </div>

              {/* Hold Notice Card */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <p>{t('booking.hold_notice')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
            <div>
              <div className="text-[11px] text-slate-400 font-semibold">{t('booking.total_amount')}</div>
              <div className="text-xl font-black text-rose-700">${totalAmount.toFixed(2)}</div>
            </div>
            <div className="text-xs text-slate-500">
              ({totalQuantity} {t('admin.bookings.tickets')})
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {step > 1 && (
              <Button
                variant="outline"
                size="md"
                onClick={() => setStep((prev) => (prev - 1) as any)}
                disabled={loading}
                className="rounded-xl flex-1 sm:flex-initial"
              >
                <PrevArrow className="w-4 h-4" />
                <span>{t('states.cancel')}</span>
              </Button>
            )}

            {step === 1 && (
              <Button
                variant="primary"
                size="md"
                onClick={handleStep1Next}
                disabled={totalQuantity === 0}
                className="rounded-xl w-full sm:w-auto"
              >
                <span>{isRtl ? 'متابعة بيانات الحاجز' : 'Continue to Details'}</span>
                <NextArrow className="w-4 h-4" />
              </Button>
            )}

            {step === 2 && (
              <Button
                variant="primary"
                size="md"
                onClick={handleStep2Next}
                className="rounded-xl w-full sm:w-auto"
              >
                <span>{isRtl ? 'مراجعة وتأكيد الحجز' : 'Review Summary'}</span>
                <NextArrow className="w-4 h-4" />
              </Button>
            )}

            {step === 3 && (
              <Button
                variant="primary"
                size="md"
                onClick={handleSubmitBooking}
                disabled={loading}
                className="rounded-xl w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <span>
                  {loading ? t('booking.processing') : t('booking.confirm_reservation')}
                </span>
                <CheckCircle2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
