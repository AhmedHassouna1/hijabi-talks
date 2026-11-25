import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Ticket,
  Printer,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Skeleton } from '../../components/common/Skeleton'
import { DigitalTicketCard } from '../../components/tickets/DigitalTicketCard'
import { checkoutService } from '../../api/checkout'
import type { Booking } from '../../types/bookings'
import type { DigitalTicket } from '../../types/tickets'

export const CheckoutSuccessView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [tickets, setTickets] = useState<DigitalTicket[]>([])

  const verifyPayment = async () => {
    if (!sessionId) {
      setError(isRtl ? 'معرف جلسة الدفع غير موجود' : 'Missing session ID')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await checkoutService.verifySession(sessionId, language)
      setBooking(data.booking)
      setTickets(data.tickets)
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    verifyPayment()
  }, [sessionId, language])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="p-8 text-center bg-white rounded-3xl border border-slate-100 shadow-sm space-y-3">
          <RefreshCw className="w-8 h-8 text-rose-700 animate-spin mx-auto" />
          <h2 className="text-lg font-bold text-slate-800">{t('checkout.verifying')}</h2>
        </div>
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-800">{isRtl ? 'تعذر التحقق من الدفع' : 'Verification Error'}</h3>
        <p className="text-slate-500 text-sm">{error}</p>
        <Link to="/events" className="inline-block">
          <Button variant="primary" size="sm">
            <span>{t('booking.back_to_event')}</span>
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Top Navigation */}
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
          <span>{t('checkout.print_tickets')}</span>
        </button>
      </div>

      {/* Success Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-start"
      >
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-10 h-10 text-emerald-300" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black">{t('checkout.success_title')}</h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">{t('checkout.success_desc')}</p>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 shrink-0">
          <div className="text-[11px] text-emerald-200">{t('booking.booking_number')}</div>
          <div className="font-mono font-black text-sm text-white">{booking.booking_number}</div>
        </div>
      </motion.div>

      {/* Tickets Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <Ticket className="w-5 h-5 text-rose-700" />
            <span>{t('checkout.digital_tickets')} ({tickets.length})</span>
          </h2>
        </div>

        <div className="space-y-4">
          {tickets.map((ticket) => (
            <DigitalTicketCard key={ticket.id} ticket={ticket} />
          ))}
        </div>
      </div>

      {/* Gate Entry Instruction Card */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t('checkout.gate_entry_notice')}
        </p>
      </div>
    </div>
  )
}
