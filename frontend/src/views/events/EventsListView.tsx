import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  MapPin,
  Users,
  Search,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Archive,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Input } from '../../components/common/Input'
import { Skeleton } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { eventsService } from '../../api/events'
import type { Event } from '../../types/events'

export const EventsListView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await eventsService.getPublicEvents(
        {
          category: selectedCategory || undefined,
          search: searchQuery || undefined,
          page: currentPage,
        },
        language
      )
      setEvents(response.events)
      setTotalPages(response.pagination.last_page)
    } catch (err: any) {
      setError(err.message || 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory, searchQuery, currentPage, language])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  const categories: { key: string; label: string }[] = [
    { key: '', label: t('events.filter_all') },
    { key: 'conference', label: t('events.category_conference') },
    { key: 'workshop', label: t('events.category_workshop') },
    { key: 'seminar', label: t('events.category_seminar') },
    { key: 'meetup', label: t('events.category_meetup') },
  ]

  return (
    <div className="space-y-12 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      {/* 1. Header */}
      <section className="text-center space-y-3 max-w-3xl mx-auto">
        <FadeIn delay={0.1}>
          <Badge variant="info">
            {t('events.page_title')}
          </Badge>
        </FadeIn>
        <FadeIn delay={0.2}>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
            {isRtl ? 'ملتقيات تصنع الإلهام وتبني المستقبل' : 'Summits Inspiring & Shaping Tomorrow'}
          </h1>
        </FadeIn>
        <FadeIn delay={0.3}>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {t('events.page_subtitle')}
          </p>
        </FadeIn>
      </section>

      {/* 2. Filter & Search Controls Bar */}
      <div className="bg-white rounded-3xl border border-slate-100 p-4 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Categories Pill Tabs */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.key}
                onClick={() => {
                  setSelectedCategory(cat.key)
                  setCurrentPage(1)
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                  selectedCategory === cat.key
                    ? 'bg-rose-700 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Box & Archive link */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Input
                placeholder={t('events.search_placeholder')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>

            <Link to="/events-archive" className="shrink-0">
              <Button variant="outline" size="sm" className="rounded-xl border-slate-200">
                <Archive className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">{t('events.archive_title')}</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. Events Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-100 p-5 space-y-4 shadow-xs">
              <Skeleton className="h-48 w-full rounded-2xl" />
              <Skeleton className="h-6 w-3/4 rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <div className="flex justify-between items-center pt-2">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-8 w-28 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="max-w-md mx-auto my-12 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
          <p className="text-slate-700 text-sm mb-4">{error}</p>
          <Button onClick={loadEvents} variant="primary" size="sm">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isRtl ? 'إعادة المحاولة' : 'Try Again'}</span>
          </Button>
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 p-8 shadow-xs max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
            <Calendar className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">{t('events.no_events')}</h3>
          <p className="text-slate-500 text-sm">{t('events.no_events_desc')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {events.map((event) => (
            <div
              key={event.id}
              className="group bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-xs hover:shadow-xl hover:border-rose-100 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Cover Image & Badges */}
              <div className="relative h-52 overflow-hidden bg-slate-100">
                <img
                  src={event.cover_image}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 start-4 flex items-center gap-2">
                  <Badge variant="info">
                    {isRtl ? event.category_label.ar : event.category_label.en}
                  </Badge>
                  {event.is_featured && (
                    <Badge variant="warning">
                      <Sparkles className="w-3 h-3 text-amber-500 me-1" />
                      <span>{isRtl ? 'مميزة' : 'Featured'}</span>
                    </Badge>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-rose-700 transition-colors line-clamp-2 leading-snug">
                    {event.title}
                  </h3>

                  <p className="text-slate-500 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                    {event.summary || event.description}
                  </p>
                </div>

                {/* Details Footer info */}
                <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-700 shrink-0" />
                    <span>
                      {new Date(event.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="line-clamp-1">{event.location_name}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      {t('events.capacity_seats')}: {event.capacity}
                    </span>
                  </div>
                </div>

                <Link to={`/events/${event.slug}`} className="block pt-2">
                  <Button variant="primary" className="w-full justify-center rounded-xl group/btn">
                    <span>{t('events.view_details')}</span>
                    <ArrowIcon className="w-4 h-4 transition-transform group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
                  </Button>
                </Link>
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
