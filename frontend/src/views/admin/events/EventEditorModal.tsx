import React, { useState, useEffect } from 'react'
import {
  Save,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Modal } from '../../../components/common/Modal'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Textarea } from '../../../components/common/Textarea'
import { Switch } from '../../../components/common/Switch'
import { eventsService } from '../../../api/events'
import type { Event, CreateEventPayload, EventCategory, EventStatus } from '../../../types/events'

interface EventEditorModalProps {
  isOpen: boolean
  onClose: () => void
  editingEvent: Event | null
  onSaved: () => void
}

export const EventEditorModal: React.FC<EventEditorModalProps> = ({
  isOpen,
  onClose,
  editingEvent,
  onSaved,
}) => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [saving, setSaving] = useState<boolean>(false)

  // Helper to format Date string to input datetime-local format
  const formatForInput = (dateStr?: string) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const pad = (n: number) => n.toString().padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
  }

  const [formData, setFormData] = useState<CreateEventPayload>({
    title_ar: '',
    title_en: '',
    slug: '',
    summary_ar: '',
    summary_en: '',
    description_ar: '',
    description_en: '',
    category: 'conference',
    cover_image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=600&fit=crop',
    location_name_ar: '',
    location_name_en: '',
    address_ar: '',
    address_en: '',
    google_maps_url: '',
    start_date: '',
    end_date: '',
    capacity: 100,
    is_featured: false,
    status: 'draft',
  })

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        title_ar: editingEvent.title_ar,
        title_en: editingEvent.title_en,
        slug: editingEvent.slug,
        summary_ar: editingEvent.summary_ar || '',
        summary_en: editingEvent.summary_en || '',
        description_ar: editingEvent.description_ar,
        description_en: editingEvent.description_en,
        category: editingEvent.category,
        cover_image: editingEvent.cover_image,
        location_name_ar: editingEvent.location_name_ar,
        location_name_en: editingEvent.location_name_en,
        address_ar: editingEvent.address_ar || '',
        address_en: editingEvent.address_en || '',
        google_maps_url: editingEvent.google_maps_url || '',
        start_date: formatForInput(editingEvent.start_date),
        end_date: formatForInput(editingEvent.end_date),
        capacity: editingEvent.capacity,
        is_featured: editingEvent.is_featured,
        status: editingEvent.status,
      })
    } else {
      setFormData({
        title_ar: '',
        title_en: '',
        slug: '',
        summary_ar: '',
        summary_en: '',
        description_ar: '',
        description_en: '',
        category: 'conference',
        cover_image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&h=600&fit=crop',
        location_name_ar: '',
        location_name_en: '',
        address_ar: '',
        address_en: '',
        google_maps_url: '',
        start_date: '',
        end_date: '',
        capacity: 150,
        is_featured: false,
        status: 'published',
      })
    }
  }, [editingEvent, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (editingEvent) {
        await eventsService.updateEvent(editingEvent.id, formData)
        toast.success(isRtl ? 'تم تحديث الفعالية بنجاح' : 'Event updated successfully')
      } else {
        await eventsService.createEvent(formData)
        toast.success(isRtl ? 'تم إنشاء الفعالية الجديدة بنجاح' : 'Event created successfully')
      }
      onSaved()
      onClose()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save event')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEvent ? t('events.admin.edit_event') : t('events.admin.create_button')}
      subtitle={isRtl ? 'أدخل تفاصيل ومواعيد وموقع الفعالية بدقة' : 'Fill in event details, dates, and venue'}
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4 pt-2">
        {/* Title AR & EN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'عنوان الفعالية (عربي)' : 'Event Title (Arabic)'}
            value={formData.title_ar}
            onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
            placeholder="مثال: المؤتمر السنوي 2026"
            required
          />
          <Input
            label={isRtl ? 'Event Title (English)' : 'Event Title (English)'}
            dir="ltr"
            value={formData.title_en}
            onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
            placeholder="e.g. Annual Summit 2026"
            required
          />
        </div>

        {/* Category & Status */}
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

        {/* Dates */}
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

        {/* Location AR & EN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'اسم المقر والمكان (عربي)' : 'Location Name (Arabic)'}
            value={formData.location_name_ar}
            onChange={(e) => setFormData({ ...formData, location_name_ar: e.target.value })}
            placeholder="مثال: مركز الملك فهد الثقافي"
            required
          />
          <Input
            label={isRtl ? 'Location Name (English)' : 'Location Name (English)'}
            dir="ltr"
            value={formData.location_name_en}
            onChange={(e) => setFormData({ ...formData, location_name_en: e.target.value })}
            placeholder="e.g. King Fahad Cultural Center"
            required
          />
        </div>

        {/* Address & Maps URL */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label={isRtl ? 'العنوان التفصيلي (اختياري)' : 'Address (Optional)'}
            value={formData.address_ar || ''}
            onChange={(e) => setFormData({ ...formData, address_ar: e.target.value })}
            placeholder="الرياض، حي الرفيعة"
          />
          <Input
            label={isRtl ? 'رابط خرائط جوجل (Google Maps)' : 'Google Maps URL'}
            dir="ltr"
            value={formData.google_maps_url || ''}
            onChange={(e) => setFormData({ ...formData, google_maps_url: e.target.value })}
            placeholder="https://maps.google.com/..."
          />
        </div>

        {/* Cover image */}
        <Input
          label={t('events.admin.cover_image')}
          dir="ltr"
          value={formData.cover_image}
          onChange={(e) => setFormData({ ...formData, cover_image: e.target.value })}
          required
        />

        {/* Summary AR & EN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label={isRtl ? 'موجز الفعالية (عربي)' : 'Summary (Arabic)'}
            rows={2}
            value={formData.summary_ar || ''}
            onChange={(e) => setFormData({ ...formData, summary_ar: e.target.value })}
          />
          <Textarea
            label={isRtl ? 'Summary (English)' : 'Summary (English)'}
            rows={2}
            dir="ltr"
            value={formData.summary_en || ''}
            onChange={(e) => setFormData({ ...formData, summary_en: e.target.value })}
          />
        </div>

        {/* Description AR & EN */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Textarea
            label={isRtl ? 'الوصف الكامل والمحاور (عربي)' : 'Full Description (Arabic)'}
            rows={4}
            value={formData.description_ar}
            onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
            required
          />
          <Textarea
            label={isRtl ? 'Full Description (English)' : 'Full Description (English)'}
            rows={4}
            dir="ltr"
            value={formData.description_en}
            onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
            required
          />
        </div>

        {/* Featured switch */}
        <div className="pt-2">
          <Switch
            label={t('events.admin.featured')}
            checked={formData.is_featured || false}
            onChange={(checked) => setFormData({ ...formData, is_featured: checked })}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            {t('states.cancel')}
          </Button>
          <Button type="submit" variant="primary" isLoading={saving}>
            <Save className="w-4 h-4" />
            <span>{t('states.save')}</span>
          </Button>
        </div>
      </form>
    </Modal>
  )
}
