import React, { useEffect, useState, useCallback } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  Save,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  FileText,
  Image as ImageIcon,
  Clock,
  Plus,
  Trash2,
  Video,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Textarea } from '../../../components/common/Textarea'
import { Switch } from '../../../components/common/Switch'
import { Badge } from '../../../components/common/Badge'
import { Skeleton } from '../../../components/common/Skeleton'
import { ImageSourceInput } from '../../../components/common/ImageSourceInput'
import { eventsService } from '../../../api/events'
import type {
  Event,
  CreateEventPayload,
  CreateEventScheduleInput,
  CreateEventMediaInput,
  EventCategory,
  EventStatus,
  EventSchedule,
  EventMedia,
} from '../../../types/events'

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=600&fit=crop'

const formatForInput = (dateStr?: string) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export const AdminEventFormView: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const isEditMode = Boolean(id)
  const navigate = useNavigate()
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  const [loading, setLoading] = useState<boolean>(isEditMode)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState<boolean>(false)

  const [formData, setFormData] = useState<CreateEventPayload>({
    title_ar: '',
    title_en: '',
    slug: '',
    summary_ar: '',
    summary_en: '',
    description_ar: '',
    description_en: '',
    category: 'conference',
    cover_image: DEFAULT_COVER,
    location_name_ar: '',
    location_name_en: '',
    address_ar: '',
    address_en: '',
    google_maps_url: '',
    zeffy_form_url: '',
    zeffy_campaign_id: '',
    start_date: '',
    end_date: '',
    capacity: 150,
    is_featured: false,
    status: 'published',
  })

  // Optional sections state
  const [agendaOpen, setAgendaOpen] = useState<boolean>(false)
  const [mediaOpen, setMediaOpen] = useState<boolean>(false)

  // Draft lists (create mode) & persisted lists (edit mode)
  const [schedules, setSchedules] = useState<(CreateEventScheduleInput & { id?: number })[]>([])
  const [mediaItems, setMediaItems] = useState<(CreateEventMediaInput & { id?: number })[]>([])

  // New schedule item inputs
  const [newSchedule, setNewSchedule] = useState<CreateEventScheduleInput>({
    day_number: 1,
    start_time: '09:00',
    end_time: '10:30',
    title_ar: '',
    title_en: '',
    speaker_name_ar: '',
    speaker_name_en: '',
    description_ar: '',
    description_en: '',
  })
  const [addingSchedule, setAddingSchedule] = useState<boolean>(false)

  // New media item inputs
  const [newMedia, setNewMedia] = useState<CreateEventMediaInput>({
    media_type: 'image',
    file_url: '',
    caption_ar: '',
    caption_en: '',
  })
  const [addingMedia, setAddingMedia] = useState<boolean>(false)

  const loadEvent = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setLoadError(null)
    try {
      const event: Event = await eventsService.getEventById(Number(id))
      setFormData({
        title_ar: event.title_ar,
        title_en: event.title_en,
        slug: event.slug,
        summary_ar: event.summary_ar || '',
        summary_en: event.summary_en || '',
        description_ar: event.description_ar,
        description_en: event.description_en,
        category: event.category,
        cover_image: event.cover_image,
        location_name_ar: event.location_name_ar,
        location_name_en: event.location_name_en,
        address_ar: event.address_ar || '',
        address_en: event.address_en || '',
        google_maps_url: event.google_maps_url || '',
        zeffy_form_url: event.zeffy_form_url || '',
        zeffy_campaign_id: event.zeffy_campaign_id || '',
        start_date: formatForInput(event.start_date),
        end_date: formatForInput(event.end_date),
        capacity: event.capacity,
        is_featured: event.is_featured,
        status: event.status,
      })
      const loadedSchedules = event.schedules || []
      const loadedMedia = event.media || []
      setSchedules(loadedSchedules)
      setMediaItems(loadedMedia)
      if (loadedSchedules.length > 0) setAgendaOpen(true)
      if (loadedMedia.length > 0) setMediaOpen(true)
    } catch (err: any) {
      setLoadError(err.message || 'Failed to load event')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    if (isEditMode) {
      loadEvent()
    }
  }, [isEditMode, loadEvent])

  const handleUploadImage = async (file: File): Promise<string> => {
    const res = await eventsService.uploadMedia(file)
    return res.url
  }

  const handleAddSchedule = async () => {
    if (!newSchedule.title_ar.trim() || !newSchedule.title_en.trim()) {
      toast.error(isRtl ? 'يرجى إدخال عنوان الجلسة بالعربية والإنجليزية' : 'Please enter session title in AR and EN')
      return
    }

    if (isEditMode && id) {
      setAddingSchedule(true)
      try {
        const created: EventSchedule = await eventsService.addScheduleItem(Number(id), newSchedule)
        setSchedules((prev) => [...prev, created])
        toast.success(isRtl ? 'تمت إضافة الجلسة بنجاح' : 'Session added successfully')
      } catch (err: any) {
        toast.error(err.message || 'Failed to add session')
        setAddingSchedule(false)
        return
      } finally {
        setAddingSchedule(false)
      }
    } else {
      setSchedules((prev) => [...prev, { ...newSchedule, order: prev.length + 1 }])
    }

    setNewSchedule({
      day_number: newSchedule.day_number || 1,
      start_time: '11:00',
      end_time: '12:30',
      title_ar: '',
      title_en: '',
      speaker_name_ar: '',
      speaker_name_en: '',
      description_ar: '',
      description_en: '',
    })
  }

  const handleRemoveSchedule = async (index: number, itemId?: number) => {
    if (isEditMode && itemId) {
      try {
        await eventsService.deleteScheduleItem(itemId)
        toast.success(isRtl ? 'تم حذف الجلسة' : 'Session deleted')
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete session')
        return
      }
    }
    setSchedules((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleAddMedia = async () => {
    if (!newMedia.file_url.trim()) {
      toast.error(isRtl ? 'يرجى رفع صورة أو إدخال رابط الوسائط' : 'Please upload an image or enter a media URL')
      return
    }

    if (isEditMode && id) {
      setAddingMedia(true)
      try {
        const created: EventMedia = await eventsService.addMediaItem(Number(id), newMedia)
        setMediaItems((prev) => [...prev, created])
        toast.success(isRtl ? 'تمت إضافة العنصر للمعرض' : 'Media added to gallery')
      } catch (err: any) {
        toast.error(err.message || 'Failed to add media')
        setAddingMedia(false)
        return
      } finally {
        setAddingMedia(false)
      }
    } else {
      setMediaItems((prev) => [...prev, { ...newMedia, display_order: prev.length + 1 }])
    }

    setNewMedia({
      media_type: 'image',
      file_url: '',
      caption_ar: '',
      caption_en: '',
    })
  }

  const handleRemoveMedia = async (index: number, itemId?: number) => {
    if (isEditMode && itemId) {
      try {
        await eventsService.deleteMediaItem(itemId)
        toast.success(isRtl ? 'تم حذف العنصر من المعرض' : 'Media deleted')
      } catch (err: any) {
        toast.error(err.message || 'Failed to delete media')
        return
      }
    }
    setMediaItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.cover_image.trim()) {
      toast.error(isRtl ? 'يرجى إضافة صورة غلاف للفعالية' : 'Please provide a cover image')
      return
    }

    setSaving(true)
    try {
      if (isEditMode && id) {
        await eventsService.updateEvent(Number(id), formData)
        toast.success(isRtl ? 'تم تحديث الفعالية بنجاح' : 'Event updated successfully')
      } else {
        const payload: CreateEventPayload = {
          ...formData,
          ...(schedules.length > 0 ? { schedules } : {}),
          ...(mediaItems.length > 0 ? { media: mediaItems } : {}),
        }
        await eventsService.createEvent(payload)
        toast.success(isRtl ? 'تم إنشاء الفعالية الجديدة بنجاح' : 'Event created successfully')
      }
      navigate('/admin/events')
    } catch (err: any) {
      toast.error(err.message || 'Failed to save event')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <Skeleton className="h-20 w-full rounded-3xl" />
        <Skeleton className="h-80 w-full rounded-3xl" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center bg-white rounded-3xl border border-brand-100 shadow-xs space-y-4">
        <AlertCircle className="w-12 h-12 text-brand-500 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">{loadError}</h3>
        <Link to="/admin/events" className="inline-block">
          <Button variant="primary" size="sm">
            <span>{t('events.admin.back_to_list')}</span>
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand-700 transition-colors"
          >
            <BackIcon className="w-4 h-4" />
            <span>{t('events.admin.back_to_list')}</span>
          </Link>
          <h1 className="text-2xl font-black text-slate-900">
            {isEditMode ? t('events.admin.edit_event') : t('events.admin.create_button')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isEditMode
              ? t('events.admin.form_edit_subtitle')
              : t('events.admin.form_create_subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/admin/events')}
            className="rounded-xl"
          >
            {t('states.cancel')}
          </Button>
          <Button type="submit" variant="primary" isLoading={saving} className="rounded-xl px-5">
            <Save className="w-4 h-4" />
            <span>{t('states.save')}</span>
          </Button>
        </div>
      </div>

      {/* Section 1: Basic Information */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t('events.admin.section_basic')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'عنوان الفعالية (عربي)' : 'Event Title (Arabic)'}
            value={formData.title_ar}
            onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
            placeholder="مثال: المؤتمر السنوي 2026"
            required
          />
          <Input
            label="Event Title (English)"
            dir="ltr"
            value={formData.title_en}
            onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
            placeholder="e.g. Annual Summit 2026"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Select
            label={isRtl ? 'تصنيف الفعالية' : 'Category'}
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value as EventCategory })}
            options={[
              { value: 'conference', label: t('events.category_conference') },
              { value: 'workshop', label: t('events.category_workshop') },
              { value: 'seminar', label: t('events.category_seminar') },
              { value: 'meetup', label: t('events.category_meetup') },
            ]}
          />

          <Select
            label={isRtl ? 'حالة النشر' : 'Status'}
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as EventStatus })}
            options={[
              { value: 'published', label: t('events.admin.status_published') },
              { value: 'draft', label: t('events.admin.status_draft') },
              { value: 'completed', label: t('events.admin.status_completed') },
              { value: 'cancelled', label: t('events.admin.status_cancelled') },
            ]}
          />

          <Input
            label={t('events.admin.capacity')}
            type="number"
            min={1}
            value={formData.capacity.toString()}
            onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 1 })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label={isRtl ? 'موجز الفعالية (عربي - اختياري)' : 'Summary (Arabic - Optional)'}
            rows={2}
            value={formData.summary_ar || ''}
            onChange={(e) => setFormData({ ...formData, summary_ar: e.target.value })}
          />
          <Textarea
            label={isRtl ? 'Summary (English - Optional)' : 'Summary (English - Optional)'}
            rows={2}
            dir="ltr"
            value={formData.summary_en || ''}
            onChange={(e) => setFormData({ ...formData, summary_en: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label={isRtl ? 'الوصف الكامل والمحاور (عربي)' : 'Full Description (Arabic)'}
            rows={4}
            value={formData.description_ar}
            onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
            required
          />
          <Textarea
            label="Full Description (English)"
            rows={4}
            dir="ltr"
            value={formData.description_en}
            onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
            required
          />
        </div>

        <div className="pt-1">
          <Switch
            label={t('events.admin.featured')}
            checked={formData.is_featured || false}
            onChange={(checked) => setFormData({ ...formData, is_featured: checked })}
          />
        </div>
      </div>

      {/* Section 2: Dates & Venue */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t('events.admin.section_schedule_venue')}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={t('events.admin.start_date')}
            type="datetime-local"
            value={formData.start_date}
            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
            required
          />
          <Input
            label={t('events.admin.end_date')}
            type="datetime-local"
            value={formData.end_date}
            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'اسم المقر والمكان (عربي)' : 'Location Name (Arabic)'}
            value={formData.location_name_ar}
            onChange={(e) => setFormData({ ...formData, location_name_ar: e.target.value })}
            placeholder="مثال: مركز الملك فهد الثقافي"
            required
          />
          <Input
            label="Location Name (English)"
            dir="ltr"
            value={formData.location_name_en}
            onChange={(e) => setFormData({ ...formData, location_name_en: e.target.value })}
            placeholder="e.g. King Fahad Cultural Center"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'العنوان التفصيلي (اختياري)' : 'Address (Optional)'}
            value={formData.address_ar || ''}
            onChange={(e) => setFormData({ ...formData, address_ar: e.target.value })}
            placeholder="الرياض، حي الرفيعة"
          />
          <Input
            label={isRtl ? 'رابط خرائط جوجل (اختياري)' : 'Google Maps URL (Optional)'}
            dir="ltr"
            leftIcon={<MapPin className="w-4 h-4 text-slate-400" />}
            value={formData.google_maps_url || ''}
            onChange={(e) => setFormData({ ...formData, google_maps_url: e.target.value })}
            placeholder="https://maps.google.com/..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <Input
            label={t('zeffy.event_form_url_label')}
            dir="ltr"
            value={formData.zeffy_form_url || ''}
            onChange={(e) => setFormData({ ...formData, zeffy_form_url: e.target.value })}
            placeholder={t('zeffy.event_form_url_placeholder')}
          />
          <Input
            label={t('zeffy.event_campaign_id_label')}
            dir="ltr"
            value={formData.zeffy_campaign_id || ''}
            onChange={(e) => setFormData({ ...formData, zeffy_campaign_id: e.target.value })}
            placeholder={t('zeffy.event_campaign_id_placeholder')}
          />
        </div>
      </div>

      {/* Section 3: Cover Image (Upload or URL) */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <ImageIcon className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t('events.admin.section_cover')}</h2>
        </div>

        <ImageSourceInput
          label={t('events.admin.cover_image')}
          value={formData.cover_image}
          onChange={(url) => setFormData({ ...formData, cover_image: url })}
          onUploadFile={handleUploadImage}
          required
        />
      </div>

      {/* Section 4: Optional Timeline & Agenda */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setAgendaOpen((o) => !o)}
          className="w-full p-6 sm:p-8 flex items-center justify-between gap-4 text-start hover:bg-slate-50/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{t('events.admin.section_agenda')}</h2>
                <Badge variant="neutral">{t('events.admin.optional_badge')}</Badge>
                {schedules.length > 0 && <Badge variant="info">{schedules.length}</Badge>}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{t('events.admin.optional_agenda_hint')}</p>
            </div>
          </div>
          {agendaOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {agendaOpen && (
          <div className="px-6 sm:px-8 pb-8 pt-2 border-t border-slate-100 space-y-6">
            {schedules.length > 0 && (
              <div className="space-y-2.5">
                {schedules.map((sch, idx) => (
                  <div
                    key={sch.id ?? `draft-sch-${idx}`}
                    className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-bold text-[10px]">
                          {t('events.day')} {sch.day_number}
                        </span>
                        <span className="font-bold text-brand-700" dir="ltr">
                          {sch.start_time} - {sch.end_time}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900">
                        {sch.title_ar} / {sch.title_en}
                      </div>
                      {(sch.speaker_name_ar || sch.speaker_name_en) && (
                        <div className="text-slate-500">
                          {t('events.speaker')}: {isRtl ? sch.speaker_name_ar || sch.speaker_name_en : sch.speaker_name_en || sch.speaker_name_ar}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveSchedule(idx, sch.id)}
                      className="p-2 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-brand-50/40 p-5 rounded-2xl border border-brand-100/70 space-y-4">
              <h4 className="font-bold text-sm text-brand-900 flex items-center gap-2">
                <Plus className="w-4 h-4" />
                <span>{t('events.admin.add_schedule')}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label={t('events.day')}
                  type="number"
                  min={1}
                  value={newSchedule.day_number.toString()}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, day_number: parseInt(e.target.value) || 1 })
                  }
                />
                <Input
                  label={isRtl ? 'وقت البدء' : 'Start Time'}
                  type="time"
                  value={newSchedule.start_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, start_time: e.target.value })}
                />
                <Input
                  label={isRtl ? 'وقت الانتهاء' : 'End Time'}
                  type="time"
                  value={newSchedule.end_time}
                  onChange={(e) => setNewSchedule({ ...newSchedule, end_time: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={isRtl ? 'عنوان الجلسة (عربي)' : 'Session Title (AR)'}
                  value={newSchedule.title_ar}
                  onChange={(e) => setNewSchedule({ ...newSchedule, title_ar: e.target.value })}
                />
                <Input
                  label="Session Title (English)"
                  dir="ltr"
                  value={newSchedule.title_en}
                  onChange={(e) => setNewSchedule({ ...newSchedule, title_en: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={isRtl ? 'اسم المتحدثة (عربي - اختياري)' : 'Speaker Name (AR - Optional)'}
                  value={newSchedule.speaker_name_ar || ''}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, speaker_name_ar: e.target.value })
                  }
                />
                <Input
                  label="Speaker Name (EN - Optional)"
                  dir="ltr"
                  value={newSchedule.speaker_name_en || ''}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, speaker_name_en: e.target.value })
                  }
                />
              </div>

              <Textarea
                label={isRtl ? 'نبذة عن الجلسة (اختياري)' : 'Session Description (Optional)'}
                rows={2}
                value={newSchedule.description_ar || ''}
                onChange={(e) => setNewSchedule({ ...newSchedule, description_ar: e.target.value })}
              />

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={addingSchedule}
                  onClick={handleAddSchedule}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'إدراج الجلسة' : 'Add Session'}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 5: Optional Photo & Media Gallery */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setMediaOpen((o) => !o)}
          className="w-full p-6 sm:p-8 flex items-center justify-between gap-4 text-start hover:bg-slate-50/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">{t('events.admin.section_media')}</h2>
                <Badge variant="neutral">{t('events.admin.optional_badge')}</Badge>
                {mediaItems.length > 0 && <Badge variant="info">{mediaItems.length}</Badge>}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{t('events.admin.optional_media_hint')}</p>
            </div>
          </div>
          {mediaOpen ? (
            <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
          )}
        </button>

        {mediaOpen && (
          <div className="px-6 sm:px-8 pb-8 pt-2 border-t border-slate-100 space-y-6">
            {mediaItems.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
                {t('events.admin.no_media_yet')}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {mediaItems.map((med, idx) => (
                  <div
                    key={med.id ?? `draft-med-${idx}`}
                    className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-44"
                  >
                    {med.media_type === 'video' ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-slate-900 text-white p-4 text-center">
                        <Video className="w-8 h-8 text-brand-400" />
                        <span dir="ltr" className="text-[11px] text-slate-300 truncate max-w-full">
                          {med.file_url}
                        </span>
                      </div>
                    ) : (
                      <img
                        src={med.file_url}
                        alt={med.caption_ar || med.caption_en || ''}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {(med.caption_ar || med.caption_en) && (
                      <div className="absolute bottom-0 inset-x-0 p-2.5 bg-gradient-to-t from-slate-950/85 to-transparent text-white text-xs truncate">
                        {isRtl ? med.caption_ar || med.caption_en : med.caption_en || med.caption_ar}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(idx, med.id)}
                      className="absolute top-2 end-2 p-1.5 rounded-lg bg-slate-900/75 text-white hover:bg-brand-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Plus className="w-4 h-4 text-brand-700" />
                  <span>{t('events.admin.add_media')}</span>
                </h4>

                <div className="w-44">
                  <Select
                    value={newMedia.media_type}
                    onChange={(e) =>
                      setNewMedia({
                        ...newMedia,
                        media_type: e.target.value as 'image' | 'video',
                        file_url: '',
                      })
                    }
                    options={[
                      { value: 'image', label: t('events.admin.media_type_image') },
                      { value: 'video', label: t('events.admin.media_type_video') },
                    ]}
                  />
                </div>
              </div>

              {newMedia.media_type === 'image' ? (
                <ImageSourceInput
                  value={newMedia.file_url}
                  onChange={(url) => setNewMedia({ ...newMedia, file_url: url })}
                  onUploadFile={handleUploadImage}
                />
              ) : (
                <Input
                  label={t('events.admin.media_url')}
                  dir="ltr"
                  value={newMedia.file_url}
                  onChange={(e) => setNewMedia({ ...newMedia, file_url: e.target.value })}
                  placeholder="https://youtube.com/... or https://..."
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label={t('events.admin.media_caption_ar')}
                  value={newMedia.caption_ar || ''}
                  onChange={(e) => setNewMedia({ ...newMedia, caption_ar: e.target.value })}
                />
                <Input
                  label={t('events.admin.media_caption_en')}
                  dir="ltr"
                  value={newMedia.caption_en || ''}
                  onChange={(e) => setNewMedia({ ...newMedia, caption_en: e.target.value })}
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={addingMedia}
                  onClick={handleAddMedia}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('events.admin.add_media')}</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  )
}
