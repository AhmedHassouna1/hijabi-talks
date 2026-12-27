import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Ticket,
  Calendar,
  MapPin,
  ExternalLink,
  AlertCircle,
  QrCode,
  User,
  CreditCard,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { bookingsService } from '../../api/bookings'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Skeleton } from '../../components/common/Skeleton'
import type { Booking } from '../../types/bookings'

export const MyTicketsView: React.FC = () => {
  const { t, language } = useLanguage()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const loadBookings = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await bookingsService.getMyBookings(language)
        if (!cancelled) {
          setBookings(data)
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const message =
            (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
            t('my_tickets.error_load')
          setError(message)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadBookings()
    return () => {
      cancelled = true
    }
  }, [language, t])

  const getBadgeVariant = (color?: string): 'success' | 'warning' | 'error' | 'info' => {
    if (color === 'green' || color === 'emerald') return 'success'
    if (color === 'amber' || color === 'yellow') return 'warning'
    if (color === 'red' || color === 'rose') return 'error'
    return 'info'
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('my_tickets.title')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('my_tickets.subtitle')}</p>
        </div>

        <Link to="/events">
          <Button variant="outline" size="sm" leftIcon={<Calendar className="w-4 h-4" />}>
            {t('my_tickets.browse_events')}
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <Skeleton className="h-44 w-full rounded-3xl" />
        </div>
      ) : error ? (
        <div className="p-6 rounded-3xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      ) : bookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-10 text-center space-y-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
            <Ticket className="w-7 h-7" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-slate-900">{t('my_tickets.empty_title')}</h2>
            <p className="text-sm text-slate-500">{t('my_tickets.empty_desc')}</p>
          </div>
          <Link to="/events" className="inline-block pt-2">
            <Button variant="primary" size="md" leftIcon={<Calendar className="w-4 h-4" />}>
              {t('my_tickets.browse_events')}
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking, index) => {
            const eventTitle = booking.event
              ? language === 'ar'
                ? booking.event.title_ar || booking.event.title
                : booking.event.title_en || booking.event.title
              : booking.booking_number

            const isPending = booking.status === 'pending' && !booking.is_expired
            const isEventEnded = Boolean(
              booking.event?.status === 'completed' ||
              (booking.event?.end_date && new Date(booking.event.end_date).getTime() < Date.now())
            )

            return (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden"
              >
                <div className="p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 border-b border-slate-100">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <Badge variant={getBadgeVariant(booking.status_color)}>
                        {booking.status_label}
                      </Badge>
                      {isEventEnded && (
                        <Badge variant="neutral">
                          {t('events.bookings.event_ended_badge')}
                        </Badge>
                      )}
                      <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-lg" dir="ltr">
                        {booking.booking_number}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">{eventTitle}</h2>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {booking.event?.start_date && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-brand-600" />
                          {new Date(booking.event.start_date).toLocaleDateString(
                            language === 'ar' ? 'ar-SA' : 'en-US',
                            { dateStyle: 'medium' }
                          )}
                        </span>
                      )}
                      {booking.event?.location_name && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-brand-600" />
                          {booking.event.location_name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
                    <div className="text-start lg:text-end">
                      <p className="text-xs text-slate-400">
                        {t('my_tickets.tickets_count')}: {booking.total_quantity}
                      </p>
                      <p className="text-lg font-extrabold text-slate-900 tabular-nums" dir="ltr">
                        {booking.currency} {Number(booking.total_amount).toFixed(2)}
                      </p>
                    </div>

                    <Link to={`/bookings/${booking.booking_number}`}>
                      <Button
                        variant={isPending ? 'primary' : 'outline'}
                        size="sm"
                        leftIcon={
                          isPending ? (
                            <CreditCard className="w-4 h-4" />
                          ) : (
                            <ExternalLink className="w-4 h-4" />
                          )
                        }
                      >
                        {isPending
                          ? t('my_tickets.complete_payment')
                          : t('my_tickets.view_booking')}
                      </Button>
                    </Link>
                  </div>
                </div>

                {booking.tickets && booking.tickets.length > 0 && (
                  <div className="p-6 sm:p-7 bg-slate-50/70 space-y-3">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {t('my_tickets.issued_tickets')}
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {booking.tickets.map((ticket) => (
                        <div
                          key={ticket.id}
                          className="p-4 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <QrCode className="w-4 h-4 text-brand-700 shrink-0" />
                              <span className="text-sm font-bold font-mono text-slate-900 truncate" dir="ltr">
                                {ticket.ticket_code}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <User className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{ticket.attendee_name}</span>
                              <span className="text-slate-300">•</span>
                              <span className="truncate">
                                {language === 'ar'
                                  ? ticket.tier_name_ar || ticket.tier_name
                                  : ticket.tier_name_en || ticket.tier_name}
                              </span>
                            </div>
                          </div>
                          <Badge
                            variant={
                              ticket.status === 'valid' && (ticket.is_event_ended || isEventEnded)
                                ? 'neutral'
                                : getBadgeVariant(ticket.status_color)
                            }
                          >
                            {ticket.status === 'valid' && (ticket.is_event_ended || isEventEnded)
                              ? t('checkout.event_ended')
                              : ticket.status_label}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
