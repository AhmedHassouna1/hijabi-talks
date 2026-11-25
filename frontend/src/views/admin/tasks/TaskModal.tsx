import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  CheckSquare,
  Calendar,
  AlertCircle,
  Clock,
  User,
  CheckCircle2,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import { tasksApi } from '../../../api/tasks'
import { eventsService } from '../../../api/events'
import { teamApi } from '../../../api/team'
import type { Task, TaskPriority, TaskStatus } from '../../../types/tasks'
import type { Event } from '../../../types/events'
import type { TeamMember } from '../../../types/team'

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  task?: Task | null
  defaultEventId?: number
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  task,
  defaultEventId,
}) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [eventId, setEventId] = useState<number | ''>('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [dueDate, setDueDate] = useState('')
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<number[]>([])

  const [events, setEvents] = useState<Event[]>([])
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load events and team members when modal opens
  useEffect(() => {
    if (isOpen) {
      eventsService.getPublicEvents({ per_page: 50 }, language)
        .then((res) => {
          if (res && res.events) setEvents(res.events)
        })
        .catch((err) => console.error('Failed to load events:', err))

      teamApi.getTeamMembers({ status: 'active', per_page: 50 })
        .then((res) => {
          if (res && res.members) setTeamMembers(res.members)
        })
        .catch((err) => console.error('Failed to load team members:', err))
    }
  }, [isOpen, language])

  // Populate form fields
  useEffect(() => {
    if (task) {
      setTitle(task.title || '')
      setDescription(task.description || '')
      setEventId(task.event_id || '')
      setPriority(task.priority || 'medium')
      setStatus(task.status || 'todo')
      setDueDate(task.due_date ? task.due_date.substring(0, 10) : '')
      setSelectedAssigneeIds(task.assignees ? task.assignees.map((a) => a.id) : [])
    } else {
      setTitle('')
      setDescription('')
      setEventId(defaultEventId || '')
      setPriority('medium')
      setStatus('todo')
      setDueDate('')
      setSelectedAssigneeIds([])
    }
    setError(null)
  }, [task, isOpen, defaultEventId])

  if (!isOpen) return null

  const toggleAssignee = (id: number) => {
    if (selectedAssigneeIds.includes(id)) {
      setSelectedAssigneeIds(selectedAssigneeIds.filter((item) => item !== id))
    } else {
      setSelectedAssigneeIds([...selectedAssigneeIds, id])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        event_id: eventId ? Number(eventId) : null,
        priority,
        status,
        due_date: dueDate ? dueDate : null,
        assignee_ids: selectedAssigneeIds,
      }

      if (task) {
        await tasksApi.updateTask(task.id, payload)
      } else {
        await tasksApi.createTask(payload)
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-2xl overflow-hidden my-8"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-rose-950 p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-amber-300">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">
                  {task ? t('tasks.edit_task') : t('tasks.add_task')}
                </h3>
                <p className="text-xs text-rose-200 mt-0.5">
                  {t('tasks.subtitle')}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Title */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                {t('tasks.fields.title')} *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Set up VIP registration gate & scanners"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20 font-medium"
              />
            </div>

            {/* Event Selector & Due Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-rose-800" />
                  <span>{t('tasks.fields.event')}</span>
                </label>
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                >
                  <option value="">{t('tasks.fields.select_event')}</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {isRtl ? ev.title_ar : ev.title_en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-rose-800" />
                  <span>{t('tasks.fields.due_date')}</span>
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>
            </div>

            {/* Priority & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('tasks.fields.priority')} *
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                >
                  <option value="low">{t('tasks.priority.low')}</option>
                  <option value="medium">{t('tasks.priority.medium')}</option>
                  <option value="high">{t('tasks.priority.high')}</option>
                  <option value="urgent">{t('tasks.priority.urgent')}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('tasks.fields.status')} *
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                  className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                >
                  <option value="todo">{t('tasks.status.todo')}</option>
                  <option value="in_progress">{t('tasks.status.in_progress')}</option>
                  <option value="in_review">{t('tasks.status.in_review')}</option>
                  <option value="completed">{t('tasks.status.completed')}</option>
                  <option value="cancelled">{t('tasks.status.cancelled')}</option>
                </select>
              </div>
            </div>

            {/* Description / Checklist */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                {t('tasks.fields.description')}
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Specific instructions, checklist, equipment needed..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
              />
            </div>

            {/* Assignees (Multi-select) */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span>{t('tasks.fields.assignees')}</span>
                <span className="text-[11px] text-slate-400 font-normal">
                  ({selectedAssigneeIds.length} {isRtl ? 'تم اختيارهم' : 'selected'})
                </span>
              </label>

              {teamMembers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50/70 border border-slate-200/80 rounded-2xl">
                  {teamMembers.map((member) => {
                    const isSelected = selectedAssigneeIds.includes(member.id)
                    return (
                      <button
                        type="button"
                        key={member.id}
                        onClick={() => toggleAssignee(member.id)}
                        className={`p-2 rounded-xl text-start border transition-all flex items-center gap-2.5 ${
                          isSelected
                            ? 'bg-rose-900 border-rose-900 text-white shadow-sm'
                            : 'bg-white border-slate-200/80 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] shrink-0 ${
                            isSelected ? 'bg-white/20 text-white' : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <div className="truncate">
                          <div className="text-xs font-bold truncate">{member.name}</div>
                          <div
                            className={`text-[10px] truncate ${
                              isSelected ? 'text-rose-200' : 'text-slate-400'
                            }`}
                          >
                            {member.profile?.job_title_ar || member.profile?.job_title_en || member.email}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="text-xs text-slate-400 py-3 text-center border border-dashed rounded-xl">
                  {t('tasks.fields.no_assignees')}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                {t('states.cancel')}
              </Button>
              <Button type="submit" variant="primary" disabled={loading} className="gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('states.save')}</span>
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
