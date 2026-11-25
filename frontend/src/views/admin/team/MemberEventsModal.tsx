import React, { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Calendar,
  Plus,
  Trash2,
  Clock,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import { Badge } from '../../../components/common/Badge'
import { teamApi } from '../../../api/team'
import { eventsService } from '../../../api/events'
import type { TeamMember } from '../../../types/team'
import type { Event } from '../../../types/events'

interface MemberEventsModalProps {
  isOpen: boolean
  onClose: () => void
  member: TeamMember | null
  onUpdated: () => void
}

export const MemberEventsModal: React.FC<MemberEventsModalProps> = ({
  isOpen,
  onClose,
  member,
  onUpdated,
}) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [events, setEvents] = useState<Event[]>([])
  const [selectedEventId, setSelectedEventId] = useState<number | ''>('')
  const [roleInEvent, setRoleInEvent] = useState('')
  const [notes, setNotes] = useState('')

  const [currentMember, setCurrentMember] = useState<TeamMember | null>(member)
  const [loading, setLoading] = useState(false)
  const [assigning, setAssigning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Load events list for selection
  useEffect(() => {
    if (isOpen) {
      eventsService.getPublicEvents({ per_page: 50 }, language)
        .then((res) => {
          if (res && res.events) {
            setEvents(res.events)
          }
        })
        .catch((err) => console.error('Failed to load events list:', err))
    }
  }, [isOpen, language])

  // Refresh member data
  const refreshMember = useCallback(async () => {
    if (!member) return
    setLoading(true)
    try {
      const data = await teamApi.getTeamMember(member.id)
      setCurrentMember(data)
    } catch (err: unknown) {
      console.error('Failed to fetch member details:', err)
    } finally {
      setLoading(false)
    }
  }, [member])

  useEffect(() => {
    setCurrentMember(member)
    setSelectedEventId('')
    setRoleInEvent('')
    setNotes('')
    setError(null)
    setSuccessMsg(null)

    if (isOpen && member) {
      refreshMember()
    }
  }, [isOpen, member, refreshMember])

  if (!isOpen || !currentMember) return null

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedEventId || !roleInEvent.trim()) return

    setError(null)
    setAssigning(true)

    try {
      await teamApi.assignEvent(currentMember.id, {
        event_id: Number(selectedEventId),
        role_in_event: roleInEvent.trim(),
        notes: notes.trim() || undefined,
      })

      setSuccessMsg(t('team.messages.assigned'))
      setSelectedEventId('')
      setRoleInEvent('')
      setNotes('')
      await refreshMember()
      onUpdated()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    } finally {
      setAssigning(false)
    }
  }

  const handleUnassign = async (eventId: number) => {
    if (!window.confirm(t('team.unassign_confirm'))) return

    setError(null)
    try {
      await teamApi.unassignEvent(currentMember.id, eventId)
      setSuccessMsg(t('team.messages.unassigned'))
      await refreshMember()
      onUpdated()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    }
  }

  const assignedEvents = currentMember.assigned_events || []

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
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">
                  {t('team.fields.assigned_events')} - {currentMember.name}
                </h3>
                <p className="text-xs text-rose-200 mt-0.5">
                  {currentMember.profile?.job_title_ar || currentMember.profile?.job_title_en}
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

          <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Existing Assigned Events List */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-rose-800" />
                <span>{t('team.fields.assigned_events')} ({assignedEvents.length})</span>
              </h4>

              {assignedEvents.length > 0 ? (
                <div className="space-y-2.5">
                  {assignedEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-3.5 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-white transition-all flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-xs text-slate-900">
                          {isRtl ? ev.title_ar : ev.title_en}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                          <Badge variant="info" className="text-[10px]">
                            {ev.role_in_event}
                          </Badge>
                          {ev.start_date && (
                            <span className="flex items-center gap-1 font-mono text-[10px]">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {new Date(ev.start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                        {ev.notes && (
                          <p className="text-[10px] text-slate-400 italic">
                            {ev.notes}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={() => handleUnassign(ev.id)}
                        className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all"
                        title={t('states.delete')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 text-center text-slate-400 text-xs border border-dashed border-slate-200 rounded-2xl">
                  {loading ? t('states.loading') : t('team.fields.no_assigned_events')}
                </div>
              )}
            </div>

            {/* Add New Event Assignment Form */}
            <form onSubmit={handleAssign} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold text-slate-800">
                {t('team.assign_event')}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {isRtl ? 'اختر الفعالية' : 'Select Event'} *
                  </label>
                  <select
                    required
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value ? Number(e.target.value) : '')}
                    className="w-full text-xs font-medium bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                  >
                    <option value="">{isRtl ? '-- اختر الفعالية --' : '-- Select Event --'}</option>
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {isRtl ? ev.title_ar : ev.title_en}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-600">
                    {t('team.fields.role_in_event')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={roleInEvent}
                    onChange={(e) => setRoleInEvent(e.target.value)}
                    placeholder="e.g. Lead Coordinator / Gate Supervisor"
                    className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-600">
                  {t('team.fields.notes')}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Special instructions or venue arrival details..."
                  className="w-full text-xs bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={assigning || !selectedEventId || !roleInEvent.trim()}
                  className="text-xs gap-1.5 py-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('team.assign_event')}</span>
                </Button>
              </div>
            </form>
          </div>

          <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
            <Button variant="outline" onClick={onClose}>
              {t('states.cancel')}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
