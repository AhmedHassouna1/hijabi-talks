import React, { useEffect, useState, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  ExternalLink,
  Sparkles,
  Ticket,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  FileText,
  Image as ImageIcon,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Tabs } from '../../components/common/Tabs'
import { Skeleton } from '../../components/common/Skeleton'
import { eventsService } from '../../api/events'
import { bookingsService } from '../../api/bookings'
import { BookingWizardModal } from './BookingWizardModal'
import type { Event, EventSchedule } from '../../types/events'
import type { TicketTier, Booking } from '../../types/bookings'

export const EventDetailsView: React.FC = () => {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const [event, setEvent] = useState<Event | null>(null)
  const [tiers, setTiers] = useState<TicketTier[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<string>('about')
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false)

  const loadEvent = useCallback(async () => {
    if (!slug) return
    setLoading(true)
    setError(null)
    try {
      const [eventData, tiersData] = await Promise.all([
        eventsService.getEventBySlug(slug, language),
        bookingsService.getEventTicketTiers(slug, language).catch(() => []),
      ])
      setEvent(eventData)
      setTiers(tiersData)
    } catch (err: any) {
      setError(err.message || 'Event not found')
    } finally {
      setLoading(false)
    }
  }, [slug, language])

  useEffect(() => {
    loadEvent()
  }, [loadEvent])

  if (loading) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-96 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="h-96 lg:col-span-2 rounded-3xl" />
          <Skeleton className="h-96 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-xl font-bold text-slate-800">{isRtl ? 'الفعالية غير موجودة' : 'Event Not Found'}</h3>
        <p className="text-slate-500 text-sm">{error}</p>
        <Link to="/events" className="inline-block">
          <Button variant="primary" size="sm">
            <span>{isRtl ? 'العودة لقائمة الفعاليات' : 'Back to Events'}</span>
          </Button>
        </Link>
      </div>
    )
  }

  const tabs = [
    { id: 'about', label: t('events.tab_about'), icon: <FileText className="w-4 h-4" /> },
    {
      id: 'agenda',
      label: `${t('events.tab_agenda')} (${event.schedules?.length || 0})`,
      icon: <Clock className="w-4 h-4" />,
    },
    {
      id: 'media',
      label: `${t('events.tab_media')} (${event.media?.length || 0})`,
      icon: <ImageIcon className="w-4 h-4" />,
    },
  ]

  // Group schedules by day_number
  const schedulesByDay = (event.schedules || []).reduce<Record<number, EventSchedule[]>>((acc, sch) => {
    const list = acc[sch.day_number] ?? []
    list.push(sch)
    acc[sch.day_number] = list
    return acc
  }, {})

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      {/* Back Link */}
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-700 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{isRtl ? 'الرجوع لكافة الفعاليات' : 'Back to All Events'}</span>
        </Link>
      </div>

      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-800">
        <div className="h-80 sm:h-96 w-full relative">
          <img
            src={event.cover_image}
            alt={event.title}
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
        </div>

        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 space-y-4 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">
              {isRtl ? event.category_label.ar : event.category_label.en}
            </Badge>
            {event.is_featured && (
              <Badge variant="warning">
                <Sparkles className="w-3 h-3 text-amber-500 me-1" />
                <span>{isRtl ? 'الحدث الأبرز' : 'Spotlight'}</span>
              </Badge>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            {event.title}
          </h1>

          <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-slate-300">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-rose-400" />
              <span>
                {new Date(event.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                  weekday: 'short',
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-rose-400" />
              <span>{event.location_name}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left/Main Column */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          </div>

          {/* TAB 1: ABOUT */}
          {activeTab === 'about' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs space-y-6">
              <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
                {t('events.tab_about')}
              </h3>

              {event.summary && (
                <p className="text-base font-semibold text-rose-900 bg-rose-50/60 p-4 rounded-2xl border border-rose-100/60 leading-relaxed">
                  {event.summary}
                </p>
              )}

              <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {event.description}
              </div>
            </div>
          )}

          {/* TAB 2: AGENDA */}
          {activeTab === 'agenda' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs space-y-8">
              <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
                {t('events.tab_agenda')}
              </h3>

              {!event.schedules || event.schedules.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-sm">
                  {isRtl ? 'سيتم الإعلان عن تفاصيل البرنامج ومكبرات الصوت قريباً.' : 'Detailed schedule will be announced shortly.'}
                </div>
              ) : (
                Object.entries(schedulesByDay).map(([dayNum, sessions]) => (
                  <div key={dayNum} className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 text-slate-800 rounded-xl text-xs font-bold">
                      <Clock className="w-3.5 h-3.5 text-rose-700" />
                      <span>{t('events.day')} {dayNum}</span>
                    </div>

                    <div className="space-y-4 border-s-2 border-rose-200 ps-4 ms-2">
                      {sessions.map((sch) => (
                        <div
                          key={sch.id}
                          className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-2 hover:bg-white hover:shadow-xs transition-all"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-rose-700 font-bold">
                            <span dir="ltr">
                              {sch.start_time} - {sch.end_time}
                            </span>
                            {sch.speaker_name && (
                              <span className="text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                                {t('events.speaker')}: {sch.speaker_name}
                              </span>
                            )}
                          </div>

                          <h4 className="text-base font-bold text-slate-900">{sch.title}</h4>

                          {sch.description && (
                            <p className="text-xs text-slate-600 leading-relaxed">{sch.description}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: MEDIA */}
          {activeTab === 'media' && (
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-xs space-y-6">
              <h3 className="text-xl font-bold text-slate-900 border-b border-slate-100 pb-4">
                {t('events.tab_media')}
              </h3>

              {!event.media || event.media.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-sm">
                  {isRtl ? 'لا توجد صور في المعرض حالياً.' : 'No gallery media available yet.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {event.media.map((med) => (
                    <div
                      key={med.id}
                      className="group relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 h-64"
                    >
                      <img
                        src={med.file_url}
                        alt={med.caption || event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {med.caption && (
                        <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-slate-950/80 to-transparent text-white text-xs">
                          {med.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right/Sidebar Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm space-y-6 sticky top-24">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {isRtl ? 'بطاقة الفعالية والحجز' : 'Event Quick Facts'}
            </h3>

            <div className="space-y-4 text-xs sm:text-sm">
              {/* Date */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-slate-400 text-xs font-semibold">{t('events.date_time')}</div>
                  <div className="font-bold text-slate-800">
                    {new Date(event.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-slate-400 text-xs font-semibold">{t('events.location')}</div>
                  <div className="font-bold text-slate-800">{event.location_name}</div>
                  {event.address && <div className="text-xs text-slate-500 mt-0.5">{event.address}</div>}
                </div>
              </div>

              {/* Capacity */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-slate-400 text-xs font-semibold">{t('events.capacity_seats')}</div>
                  <div className="font-bold text-slate-800">{event.capacity} {isRtl ? 'مقعد' : 'Seats'}</div>
                </div>
              </div>
            </div>

            {/* Google maps link */}
            {event.google_maps_url && (
              <a
                href={event.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                <Button variant="outline" size="sm" className="w-full justify-center rounded-xl border-slate-200">
                  <MapPin className="w-3.5 h-3.5 text-rose-700" />
                  <span>{t('events.direction_map')}</span>
                  <ExternalLink className="w-3 h-3 ms-1" />
                </Button>
              </a>
            )}

            {/* Reserve Ticket CTA Box */}
            <div className="bg-gradient-to-br from-rose-700 via-rose-800 to-rose-950 text-white rounded-3xl p-6 space-y-4 shadow-xl shadow-rose-900/15 border border-rose-600/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                    <Ticket className="w-4 h-4 text-amber-300" />
                  </div>
                  <span>{t('booking.title')}</span>
                </div>
                {tiers.length > 0 && (
                  <Badge variant="warning" className="font-mono text-xs">
                    {tiers.filter((t) => !t.is_sold_out).length} {isRtl ? 'فئات متاحة' : 'tiers open'}
                  </Badge>
                )}
              </div>

              {tiers.length > 0 ? (
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    {tiers.slice(0, 3).map((tier) => (
                      <div
                        key={tier.id}
                        className="flex items-center justify-between text-xs bg-black/20 px-3 py-2 rounded-xl backdrop-blur-xs"
                      >
                        <span className="font-medium text-rose-100 truncate max-w-[140px]">{tier.name}</span>
                        <span className="font-bold text-amber-300">
                          {tier.price === 0 ? t('booking.free') : `$${tier.price}`}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => setIsBookingModalOpen(true)}
                    className="w-full justify-center rounded-2xl font-bold bg-amber-400 hover:bg-amber-500 text-slate-950 border-0 shadow-md py-3 text-sm"
                  >
                    <Ticket className="w-4 h-4 me-1.5" />
                    <span>{t('booking.reserve_seats')}</span>
                  </Button>
                </div>
              ) : (
                <div className="text-center py-2 space-y-3">
                  <p className="text-xs text-rose-200 leading-relaxed">
                    {t('booking.no_tiers')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Booking Wizard Modal */}
      {event && (
        <BookingWizardModal
          isOpen={isBookingModalOpen}
          onClose={() => setIsBookingModalOpen(false)}
          event={event}
          tiers={tiers}
          onSuccess={(booking: Booking) => {
            setIsBookingModalOpen(false)
            navigate(`/bookings/${booking.booking_number}`)
          }}
        />
      )}
    </div>
  )
}
