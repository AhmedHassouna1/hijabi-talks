import React, { useEffect, useState, useCallback } from 'react'
import {
  Plus,
  Edit2,
  Trash2,
  Clock,
  Search,
  Sparkles,
  Eye,
  Ticket,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { DataTable, type Column } from '../../../components/common/DataTable'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Badge } from '../../../components/common/Badge'
import { eventsService } from '../../../api/events'
import { EventEditorModal } from './EventEditorModal'
import { EventScheduleModal } from './EventScheduleModal'
import { EventTicketTiersModal } from './EventTicketTiersModal'
import type { Event, EventStatus } from '../../../types/events'

export const AdminEventsListView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)

  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    completed: 0,
  })

  // Modals state
  const [editorModalOpen, setEditorModalOpen] = useState<boolean>(false)
  const [scheduleModalOpen, setScheduleModalOpen] = useState<boolean>(false)
  const [tiersModalOpen, setTiersModalOpen] = useState<boolean>(false)
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

  const loadEvents = useCallback(async () => {
    setLoading(true)
    try {
      const response = await eventsService.getAdminEvents({
        search: searchQuery || undefined,
        status: statusFilter || undefined,
        category: categoryFilter || undefined,
        page: currentPage,
      })
      setEvents(response.events)
      setTotalPages(response.pagination.last_page)
      setStats(response.stats)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load events')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, statusFilter, categoryFilter, currentPage])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  const handleOpenCreate = () => {
    setSelectedEvent(null)
    setEditorModalOpen(true)
  }

  const handleOpenEdit = (event: Event) => {
    setSelectedEvent(event)
    setEditorModalOpen(true)
  }

  const handleOpenSchedule = (event: Event) => {
    setSelectedEvent(event)
    setScheduleModalOpen(true)
  }

  const handleDelete = async (event: Event) => {
    if (!window.confirm(t('events.admin.confirm_delete'))) return

    try {
      await eventsService.deleteEvent(event.id)
      toast.success(isRtl ? 'تم حذف الفعالية بنجاح' : 'Event deleted successfully')
      loadEvents()
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete event')
    }
  }

  const getStatusBadge = (status: EventStatus, label: { ar: string; en: string }) => {
    const text = isRtl ? label.ar : label.en
    switch (status) {
      case 'published':
        return <Badge variant="success">{text}</Badge>
      case 'draft':
        return <Badge variant="warning">{text}</Badge>
      case 'completed':
        return <Badge variant="neutral">{text}</Badge>
      case 'cancelled':
        return <Badge variant="error">{text}</Badge>
      default:
        return <Badge variant="neutral">{text}</Badge>
    }
  }

  const columns: Column<Event>[] = [
    {
      key: 'cover',
      header: 'الغلاف / Cover',
      render: (item) => (
        <div className="w-16 h-11 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
          <img src={item.cover_image} alt="" className="w-full h-full object-cover" />
        </div>
      ),
    },
    {
      key: 'title',
      header: 'الفعالية / Event',
      render: (item) => (
        <div className="space-y-1 max-w-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-900 line-clamp-1">{item.title_ar}</span>
            {item.is_featured && (
              <span className="text-amber-500" title="Featured Event">
                <Sparkles className="w-3.5 h-3.5 fill-amber-400" />
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 line-clamp-1">{item.title_en}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'التصنيف / Category',
      render: (item) => (
        <Badge variant="info">
          {isRtl ? item.category_label.ar : item.category_label.en}
        </Badge>
      ),
    },
    {
      key: 'dates',
      header: 'المواعيد / Dates',
      render: (item) => (
        <div className="text-[11px] space-y-0.5 text-slate-600">
          <div>
            {new Date(item.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
          <div className="text-slate-400">
            {item.location_name_ar}
          </div>
        </div>
      ),
    },
    {
      key: 'capacity',
      header: 'السعة / Capacity',
      render: (item) => (
        <span className="font-semibold text-slate-700">
          {item.capacity} {isRtl ? 'مقعد' : 'Seats'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة / Status',
      render: (item) => getStatusBadge(item.status, item.status_label),
    },
    {
      key: 'actions',
      header: t('states.actions'),
      render: (item) => (
        <div className="flex items-center gap-1.5">
          <Link to={`/events/${item.slug}`} target="_blank" title="عرض في الموقع">
            <Button size="sm" variant="outline" className="p-1.5 h-auto rounded-lg text-slate-500 hover:text-slate-900">
              <Eye className="w-3.5 h-3.5" />
            </Button>
          </Link>

          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200"
            title={t('admin.tickets.title')}
            onClick={() => {
              setSelectedEvent(item)
              setTiersModalOpen(true)
            }}
          >
            <Ticket className="w-3.5 h-3.5" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-amber-700 hover:bg-amber-50 hover:border-amber-200"
            title={t('events.admin.agenda_button')}
            onClick={() => handleOpenSchedule(item)}
          >
            <Clock className="w-3.5 h-3.5" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-rose-700 hover:bg-rose-50"
            title={t('events.admin.edit_event')}
            onClick={() => handleOpenEdit(item)}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Button>

          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-200"
            title="حذف الفعالية"
            onClick={() => handleDelete(item)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{t('events.admin.title')}</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{t('events.admin.subtitle')}</p>
        </div>

        <Button
          onClick={handleOpenCreate}
          variant="primary"
          className="rounded-xl px-5 shadow-md shadow-rose-900/10"
        >
          <Plus className="w-4 h-4" />
          <span>{t('events.admin.create_button')}</span>
        </Button>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-semibold text-slate-400">{isRtl ? 'إجمالي الفعاليات' : 'Total Events'}</div>
          <div className="text-2xl font-black text-slate-900">{stats.total}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-semibold text-emerald-600">{isRtl ? 'منشورة وقادمة' : 'Published'}</div>
          <div className="text-2xl font-black text-emerald-700">{stats.published}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-semibold text-amber-600">{isRtl ? 'مسودات تحت الإعداد' : 'Drafts'}</div>
          <div className="text-2xl font-black text-amber-700">{stats.draft}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs text-center space-y-1">
          <div className="text-xs font-semibold text-slate-500">{isRtl ? 'فعاليات منتهية' : 'Completed'}</div>
          <div className="text-2xl font-black text-slate-700">{stats.completed}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-80">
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

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="w-full sm:w-40">
            <Select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setCurrentPage(1)
              }}
              options={[
                { value: '', label: isRtl ? 'كافة التصنيفات' : 'All Categories' },
                { value: 'conference', label: t('events.category_conference') },
                { value: 'workshop', label: t('events.category_workshop') },
                { value: 'seminar', label: t('events.category_seminar') },
                { value: 'meetup', label: t('events.category_meetup') },
              ]}
            />
          </div>

          <div className="w-full sm:w-36">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setCurrentPage(1)
              }}
              options={[
                { value: '', label: isRtl ? 'كافة الحالات' : 'All Statuses' },
                { value: 'published', label: t('events.admin.status_published') },
                { value: 'draft', label: t('events.admin.status_draft') },
                { value: 'completed', label: t('events.admin.status_completed') },
                { value: 'cancelled', label: t('events.admin.status_cancelled') },
              ]}
            />
          </div>
        </div>
      </div>

      {/* DataTable */}
      <DataTable
        data={events}
        columns={columns}
        isLoading={loading}
        emptyMessage={isRtl ? 'لم يتم العثور على أي فعاليات' : 'No events found'}
        emptySubtitle={isRtl ? 'اضغط على زر إنشاء فعالية جديدة لإضافة فعالياتك.' : 'Click Create New Event to start.'}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        keyExtractor={(item) => item.id}
      />

      {/* Modals */}
      <EventEditorModal
        isOpen={editorModalOpen}
        onClose={() => setEditorModalOpen(false)}
        editingEvent={selectedEvent}
        onSaved={loadEvents}
      />

      <EventScheduleModal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        event={selectedEvent}
        onScheduleUpdated={loadEvents}
      />

      <EventTicketTiersModal
        isOpen={tiersModalOpen}
        onClose={() => setTiersModalOpen(false)}
        event={selectedEvent}
      />
    </div>
  )
}
