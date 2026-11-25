import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  Ticket,
  User,
  Mail,
  Phone,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Printer,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Skeleton } from '../../components/common/Skeleton'
import { bookingsService } from '../../api/bookings'
import type { Booking } from '../../types/bookings'

export const BookingSummaryView: React.FC = () => {
  const { bookingNumber } = useParams<{ bookingNumber: string }>()
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const [booking, setBooking] = useState<Booking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState<string>('')

  useEffect(() => {
    if (!bookingNumber) return

    const loadBooking = async () => {
      setLoading(true)
      try {
        const data = await bookingsService.getBookingByNumber(bookingNumber, language)
        setBooking(data)
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || 'Booking not found')
      } finally {
        setLoading(false)
      }
    }

    loadBooking()
  }, [bookingNumber, language])

  // Countdown timer for pending holds
  useEffect(() => {
    if (!booking || booking.status !== 'pending' || !booking.expires_at) return

    const updateTimer = () => {
      const diff = new Date(booking.expires_at!).getTime() - new Date().getTime()
      if (diff <= 0) {
        setTimeLeft(isRtl ? 'انتهت المهلة' : 'Expired')
        return
      }
      const mins = Math.floor(diff / 60000)
      const secs = Math.floor((diff % 60000) / 1000)
      setTimeLeft(`${mins}:${secs < 10 ? '0' : ''}${secs}`)
    }

    updateTimer()
    const timer = setInterval(updateTimer, 1000)
    return () => clearInterval(timer)
  }, [booking, isRtl])

  const copyBookingNumber = () => {
    if (!booking) return
    navigator.clipboard.writeText(booking.booking_number)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-80 rounded-3xl" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-800">{isRtl ? 'الحجز غير موجود' : 'Booking Not Found'}</h3>
        <p className="text-slate-500 text-sm">{error}</p>
        <Link to="/events" className="inline-block">
          <Button variant="primary" size="sm">
            <span>{t('booking.back_to_event')}</span>
          </Button>
        </Link>
      </div>
    )
  }

  const isConfirmed = booking.status === 'confirmed'
  const isCancelled = booking.status === 'cancelled'
  const isPending = booking.status === 'pending'

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to={booking.event ? `/events/${booking.event.slug}` : '/events'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t('booking.back_to_event')}</span>
        </Link>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3.5 py-1.5 rounded-xl shadow-xs transition-colors"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>{isRtl ? 'طباعة الإيصال' : 'Print Summary'}</span>
        </button>
      </div>

      {/* Main Success Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden"
      >
        {/* Card Header Banner */}
        <div
          className={`p-6 sm:p-8 text-white relative overflow-hidden ${
            isConfirmed
              ? 'bg-gradient-to-r from-emerald-800 to-teal-900'
              : isCancelled
              ? 'bg-gradient-to-r from-slate-800 to-slate-950'
              : 'bg-gradient-to-r from-rose-900 via-rose-800 to-amber-900'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-8 h-8 text-amber-300" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-black">{t('booking.success_title')}</h1>
                <p className="text-xs sm:text-sm text-rose-100 mt-1">{t('booking.success_desc')}</p>
              </div>
            </div>

            <Badge
              variant={isConfirmed ? 'success' : isCancelled ? 'error' : 'warning'}
              className="self-start sm:self-center font-bold px-4 py-1.5 rounded-xl uppercase tracking-wider text-xs"
            >
              {booking.status_label}
            </Badge>
          </div>

          {/* Booking Number Pill */}
          <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-rose-200 font-medium">{t('booking.booking_number')}:</span>
              <div className="text-lg sm:text-xl font-mono font-black tracking-wider text-white">
                {booking.booking_number}
              </div>
            </div>

            <button
              onClick={copyBookingNumber}
              className="inline-flex items-center gap-1.5 text-xs bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-xl transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ الرقم' : 'Copy')}</span>
            </button>
          </div>
        </div>

        {/* Hold Notice for Pending */}
        {isPending && timeLeft && (
          <div className="bg-amber-50 border-b border-amber-200 p-4 flex items-center justify-between text-xs sm:text-sm text-amber-900">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-700 animate-pulse" />
              <span>{t('booking.hold_timer')}:</span>
            </div>
            <span className="font-mono font-black text-amber-900 bg-amber-200/60 px-3 py-1 rounded-lg">
              {timeLeft}
            </span>
          </div>
        )}

        {/* Card Body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Event Quick Info */}
          {booking.event && (
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-3">
              <div className="font-bold text-slate-900 text-base">{booking.event.title}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-rose-700 shrink-0" />
                  <span>
                    {new Date(booking.event.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{booking.event.location_name}</span>
                </div>
              </div>
            </div>
          )}

          {/* Reserved Items Breakdown */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Ticket className="w-4 h-4 text-rose-700" />
              <span>{t('booking.order_summary')}</span>
            </h3>

            <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 text-xs sm:text-sm">
              {booking.items.map((item) => (
                <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="font-bold text-slate-800">{item.tier_name || 'Ticket Tier'}</div>
                    <div className="text-slate-400 text-xs mt-0.5">
                      ${item.unit_price} × {item.quantity} {isRtl ? 'تذاكر' : 'tickets'}
                    </div>
                  </div>
                  <div className="font-black text-slate-900 text-sm sm:text-base">
                    ${item.subtotal.toFixed(2)}
                  </div>
                </div>
              ))}

              {/* Total Row */}
              <div className="p-4 bg-slate-50/80 flex items-center justify-between">
                <span className="font-bold text-slate-700">{t('booking.total_amount')}</span>
                <span className="text-lg font-black text-rose-700">
                  ${booking.total_amount.toFixed(2)} {booking.currency}
                </span>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <User className="w-4 h-4 text-slate-700" />
              <span>{t('booking.step_2')}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-4 h-4 text-slate-400" />
                <span className="font-semibold">{booking.customer_name}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-slate-400" />
                <span>{booking.customer_email}</span>
              </div>
              {booking.customer_phone && (
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{booking.customer_phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Phase 7 Bridge Notice */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-200/60 text-slate-700 text-xs flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold text-rose-900 block mb-0.5">
                {isRtl ? 'المرحلة القادمة (المرحلة 7): الدفع الإلكتروني وإصدار التذاكر' : 'Next: Online Payment & E-Tickets (Phase 7)'}
              </span>
              {isRtl
                ? 'تم تسجيل وحجز مقاعدك بنجاح في النظام كحجز مبدئي. بوابة الدفع الإلكتروني عبر Stripe وإصدار التذاكر المشفرة برمز QR سيتم تفعيلها رسمياً في المرحلة السابعة.'
                : 'Your seats are successfully reserved in the system. Stripe checkout and QR-coded digital tickets will be enabled in Phase 7.'}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
