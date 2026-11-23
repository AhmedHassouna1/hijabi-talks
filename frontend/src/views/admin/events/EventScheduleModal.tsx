import React, { useState } from 'react'
import {
  Clock,
  Plus,
  Trash2,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Modal } from '../../../components/common/Modal'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Textarea } from '../../../components/common/Textarea'
import { eventsService } from '../../../api/events'
import type { Event, EventSchedule } from '../../../types/events'

interface EventScheduleModalProps {
  isOpen: boolean
  onClose: () => void
  event: Event | null
  onScheduleUpdated: () => void
}

export const EventScheduleModal: React.FC<EventScheduleModalProps> = ({
  isOpen,
  onClose,
  event,
  onScheduleUpdated,
}) => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [saving, setSaving] = useState<boolean>(false)
  const [formData, setFormData] = useState<Partial<EventSchedule>>({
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

  if (!event) return null

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await eventsService.addScheduleItem(event.id, formData)
      toast.success(isRtl ? 'تم إضافة الجلسة بنجاح' : 'Session added successfully')
      setFormData({
        day_number: formData.day_number || 1,
        start_time: '11:00',
        end_time: '12:30',
        title_ar: '',
        title_en: '',
        speaker_name_ar: '',
        speaker_name_en: '',
        description_ar: '',
        description_en: '',
      })
      onScheduleUpdated()
    } catch (err: any) {
      toast.error(err.message || 'Failed to add schedule item')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSchedule = async (scheduleId: number) => {
    if (!window.confirm(isRtl ? 'هل أنت متأكد من حذف هذه الجلسة؟' : 'Delete this session?')) return

    try {
      await eventsService.deleteScheduleItem(scheduleId)
      toast.success(isRtl ? 'تم حذف الجلسة بنجاح' : 'Session deleted')
      onScheduleUpdated()
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete schedule item')
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${t('events.admin.manage_agenda')}: ${event.title}`}
      subtitle={isRtl ? 'إدارة الجلسات والفقرات اليومية وأسماء المتحدثات' : 'Manage sessions, speakers, and daily timelines'}
      maxWidth="2xl"
    >
      <div className="space-y-8 pt-2">
        {/* Existing Schedules List */}
        <div className="space-y-3">
          <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Clock className="w-4 h-4 text-rose-700" />
            <span>{isRtl ? 'الجلسات والفقرات المضافة حالياً' : 'Current Sessions'} ({event.schedules?.length || 0})</span>
          </h4>

          {!event.schedules || event.schedules.length === 0 ? (
            <div className="p-4 bg-slate-50 rounded-2xl text-center text-xs text-slate-400">
              {isRtl ? 'لم يتم إضافة أي جلسات لهذا الحدث بعد.' : 'No sessions added yet.'}
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pe-1">
              {event.schedules.map((sch) => (
                <div
                  key={sch.id}
                  className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-700 font-bold text-[10px]">
                        {t('events.day')} {sch.day_number}
                      </span>
                      <span className="font-bold text-rose-700" dir="ltr">
                        {sch.start_time} - {sch.end_time}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900">{sch.title_ar} / {sch.title_en}</div>
                    {sch.speaker_name_ar && (
                      <div className="text-slate-500">
                        {t('events.speaker')}: {sch.speaker_name_ar}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteSchedule(sch.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form: Add New Session */}
        <form onSubmit={handleAddSchedule} className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100/60 space-y-4">
          <h5 className="font-bold text-sm text-rose-900 flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>{t('events.admin.add_schedule')}</span>
          </h5>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label={t('events.day')}
              type="number"
              min={1}
              value={formData.day_number?.toString() || '1'}
              onChange={(e) => setFormData({ ...formData, day_number: parseInt(e.target.value) || 1 })}
              required
            />
            <Input
              label={isRtl ? 'وقت البدء' : 'Start Time'}
              type="time"
              value={formData.start_time || ''}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              required
            />
            <Input
              label={isRtl ? 'وقت الانتهاء' : 'End Time'}
              type="time"
              value={formData.end_time || ''}
              onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={isRtl ? 'عنوان الجلسة (عربي)' : 'Session Title (AR)'}
              value={formData.title_ar || ''}
              onChange={(e) => setFormData({ ...formData, title_ar: e.target.value })}
              required
            />
            <Input
              label={isRtl ? 'Session Title (English)' : 'Session Title (EN)'}
              dir="ltr"
              value={formData.title_en || ''}
              onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={isRtl ? 'اسم المتحدثة (عربي)' : 'Speaker Name (AR)'}
              value={formData.speaker_name_ar || ''}
              onChange={(e) => setFormData({ ...formData, speaker_name_ar: e.target.value })}
            />
            <Input
              label={isRtl ? 'Speaker Name (English)' : 'Speaker Name (EN)'}
              dir="ltr"
              value={formData.speaker_name_en || ''}
              onChange={(e) => setFormData({ ...formData, speaker_name_en: e.target.value })}
            />
          </div>

          <Textarea
            label={isRtl ? 'نبذة عن الجلسة (اختياري)' : 'Session Description (Optional)'}
            rows={2}
            value={formData.description_ar || ''}
            onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="sm" isLoading={saving}>
              <Plus className="w-3.5 h-3.5" />
              <span>{isRtl ? 'إدراج الجلسة' : 'Add Session'}</span>
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
