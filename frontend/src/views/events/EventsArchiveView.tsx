import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Archive,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Skeleton } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { eventsService } from '../../api/events'
import type { Event } from '../../types/events'

export const EventsArchiveView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)

  const loadArchive = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await eventsService.getArchivedEvents({ page: currentPage }, language)
      setEvents(response.events)
      setTotalPages(response.pagination.last_page)
    } catch (err: any) {
      setError(err.message || 'Failed to load archive')
    } finally {
      setLoading(false)
    }
  }, [currentPage, language])

  useEffect(() => {
    loadArchive()
  }, [loadArchive])

  return (
    <div className="space-y-10 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* Back Link */}
      <div>
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-rose-700 transition-colors"
        >
          <BackIcon className="w-4 h-4" />
          <span>{isRtl ? 'العودة للفعاليات القادمة' : 'Back to Upcoming Events'}</span>
        </Link>
      </div>

      {/* Header */}
      <section className="text-center space-y-3 max-w-2xl mx-auto">
        <FadeIn delay={0.1}>
          <Badge variant="neutral">
            <Archive className="w-3.5 h-3.5 me-1 text-slate-500" />
            <span>{t('events.archive_title')}</span>
          </Badge>
        </FadeIn>
        <FadeIn delay={0.2}>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
            {isRtl ? 'ذاكرة الفعاليات والإنجازات السابقة' : 'Memory of Past Summits & Milestones'}
          </h1>
        </FadeIn>
        <FadeIn delay={0.3}>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {t('events.archive_subtitle')}
          </p>
        </FadeIn>
      </section>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-80 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <div className="max-w-md mx-auto my-12 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
          <p className="text-slate-700 text-sm mb-4">{error}</p>
          <Button onClick={loadArchive} variant="primary" size="sm">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isRtl ? 'إعادة المحاولة' : 'Try Again'}</span>
          </Button>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 shadow-xs max-w-md mx-auto space-y-3">
          <Archive className="w-10 h-10 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">{isRtl ? 'لا توجد فعاليات في الأرشيف' : 'No archived events yet'}</h4>
          <p className="text-slate-400 text-xs">{isRtl ? 'سيتم توثيق الفعاليات المكتملة هنا فور انتهائها.' : 'Completed events will be archived here.'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {events.map((event) => (
            <div
              key={event.id}
              className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="h-60 relative overflow-hidden bg-slate-100">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-500"
                />
                <div className="absolute top-4 start-4">
                  <Badge variant="neutral">
                    {isRtl ? 'فعالية مكتملة' : 'Completed Event'}
                  </Badge>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(event.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {event.location_name}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-slate-900 leading-snug">
                    {event.title}
                  </h3>

                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed line-clamp-3">
                    {event.summary || event.description}
                  </p>
                </div>

                {/* Media Preview Thumbnails */}
                {event.media && event.media.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>{isRtl ? 'لقطات من الحدث' : 'Event Snapshots'}</span>
                    </div>
                    <div className="flex gap-2">
                      {event.media.slice(0, 4).map((med) => (
                        <div key={med.id} className="w-16 h-12 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                          <img src={med.file_url} alt="" className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 pt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`w-10 h-10 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                currentPage === page
                  ? 'bg-rose-700 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
