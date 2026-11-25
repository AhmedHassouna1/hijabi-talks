import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Ticket,
  Plus,
  Trash2,
  Edit2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import { Badge } from '../../../components/common/Badge'
import { Input } from '../../../components/common/Input'
import { bookingsService } from '../../../api/bookings'
import type { Event } from '../../../types/events'
import type { TicketTier, TicketTierPayload } from '../../../types/bookings'

interface EventTicketTiersModalProps {
  isOpen: boolean
  onClose: () => void
  event: Event | null
}

export const EventTicketTiersModal: React.FC<EventTicketTiersModalProps> = ({
  isOpen,
  onClose,
  event,
}) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [tiers, setTiers] = useState<TicketTier[]>([])
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  // Form mode: 'list' | 'add' | 'edit'
  const [mode, setMode] = useState<'list' | 'add' | 'edit'>('list')
  const [editingTierId, setEditingTierId] = useState<number | null>(null)

  // Form fields
  const [nameAr, setNameAr] = useState('')
  const [nameEn, setNameEn] = useState('')
  const [descAr, setDescAr] = useState('')
  const [descEn, setDescEn] = useState('')
  const [price, setPrice] = useState<number>(0)
  const [capacity, setCapacity] = useState<number>(50)
  const [maxPerOrder, setMaxPerOrder] = useState<number>(5)
  const [isActive, setIsActive] = useState<boolean>(true)
  const [sortOrder, setSortOrder] = useState<number>(1)

  const loadTiers = useCallback(async () => {
    if (!event) return
    setLoading(true)
    setError(null)
    try {
      const data = await bookingsService.getAdminTicketTiers(event.id, language)
      setTiers(data)
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to load tiers')
    } finally {
      setLoading(false)
    }
  }, [event, language])

  useEffect(() => {
    if (isOpen && event) {
      loadTiers()
      setMode('list')
      setError(null)
      setSuccessMsg(null)
    }
  }, [isOpen, event, loadTiers])

  if (!isOpen || !event) return null

  const resetForm = () => {
    setNameAr('')
    setNameEn('')
    setDescAr('')
    setDescEn('')
    setPrice(0)
    setCapacity(50)
    setMaxPerOrder(5)
    setIsActive(true)
    setSortOrder(tiers.length + 1)
    setEditingTierId(null)
    setMode('list')
  }

  const handleStartAdd = () => {
    resetForm()
    setMode('add')
  }

  const handleStartEdit = (tier: TicketTier) => {
    setNameAr(tier.name_ar)
    setNameEn(tier.name_en)
    setDescAr(tier.description_ar || '')
    setDescEn(tier.description_en || '')
    setPrice(tier.price)
    setCapacity(tier.capacity)
    setMaxPerOrder(tier.max_per_order)
    setIsActive(tier.is_active)
    setSortOrder(tier.sort_order)
    setEditingTierId(tier.id)
    setMode('edit')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nameAr.trim() || !nameEn.trim()) {
      setError(isRtl ? 'يرجى إدخال اسم الفئة بالعربية والإنجليزية.' : 'Please provide tier names in both languages.')
      return
    }

    setSubmitting(true)
    setError(null)
    setSuccessMsg(null)

    const payload: TicketTierPayload = {
      name_ar: nameAr.trim(),
      name_en: nameEn.trim(),
      description_ar: descAr.trim() || undefined,
      description_en: descEn.trim() || undefined,
      price: Number(price),
      capacity: Number(capacity),
      max_per_order: Number(maxPerOrder),
      is_active: isActive,
      sort_order: Number(sortOrder),
    }

    try {
      if (mode === 'add') {
        await bookingsService.createAdminTicketTier(event.id, payload)
        setSuccessMsg(isRtl ? 'تم إنشاء فئة التذكرة بنجاح' : 'Ticket tier created successfully')
      } else if (mode === 'edit' && editingTierId) {
        await bookingsService.updateAdminTicketTier(editingTierId, payload)
        setSuccessMsg(isRtl ? 'تم تحديث فئة التذكرة بنجاح' : 'Ticket tier updated successfully')
      }
      await loadTiers()
      resetForm()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (tierId: number) => {
    if (!window.confirm(t('admin.tickets.confirm_delete'))) return

    try {
      await bookingsService.deleteAdminTicketTier(tierId)
      setSuccessMsg(isRtl ? 'تم حذف فئة التذكرة بنجاح' : 'Tier deleted successfully')
      await loadTiers()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Cannot delete tier')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-900 to-rose-950 p-6 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
              <Ticket className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-bold">{t('admin.tickets.title')}</h3>
              <p className="text-xs text-rose-200 line-clamp-1">{event.title}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors text-sm"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs sm:text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'list' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">
                  {tiers.length} {isRtl ? 'فئات مسجلة' : 'Tiers Configured'}
                </span>

                <Button variant="primary" size="sm" onClick={handleStartAdd} className="rounded-xl">
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('admin.tickets.add_tier')}</span>
                </Button>
              </div>

              {loading ? (
                <div className="p-12 text-center text-slate-400 text-sm">
                  {t('states.loading')}
                </div>
              ) : tiers.length === 0 ? (
                <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-100 space-y-3">
                  <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-500">{t('admin.tickets.no_tiers')}</p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                  {tiers.map((tier) => (
                    <div
                      key={tier.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm sm:text-base">
                            {isRtl ? tier.name_ar : tier.name_en}
                          </span>
                          <span className="text-xs text-slate-400">
                            ({isRtl ? tier.name_en : tier.name_ar})
                          </span>
                          {!tier.is_active && (
                            <Badge variant="neutral">
                              {isRtl ? 'معطلة' : 'Inactive'}
                            </Badge>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                          <span className="font-semibold text-rose-700">
                            ${tier.price}
                          </span>
                          <span>•</span>
                          <span>
                            {t('admin.tickets.capacity')}: <strong>{tier.capacity}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            {t('admin.tickets.reserved')}: <strong>{tier.reserved_count}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            {t('admin.tickets.remaining')}:{' '}
                            <strong className={tier.remaining_capacity <= 5 ? 'text-amber-600' : 'text-emerald-600'}>
                              {tier.remaining_capacity}
                            </strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartEdit(tier)}
                          className="rounded-xl h-8 px-2.5"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          <span>{t('states.edit')}</span>
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => handleDelete(tier.id)}
                          className="rounded-xl h-8 px-2.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Add or Edit Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2">
                {mode === 'add' ? t('admin.tickets.add_tier') : t('admin.tickets.edit_tier')}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.name_ar')} *
                  </label>
                  <Input
                    type="text"
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="مثال: التذكرة العامة"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.name_en')} *
                  </label>
                  <Input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. Standard Pass"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.desc_ar')}
                  </label>
                  <Input
                    type="text"
                    value={descAr}
                    onChange={(e) => setDescAr(e.target.value)}
                    placeholder="وصف ومميزات الفئة..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.desc_en')}
                  </label>
                  <Input
                    type="text"
                    value={descEn}
                    onChange={(e) => setDescEn(e.target.value)}
                    placeholder="Tier features description..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.price')} *
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.capacity')} *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.max_per_order')} *
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="50"
                    value={maxPerOrder}
                    onChange={(e) => setMaxPerOrder(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('admin.tickets.sort_order')}
                  </label>
                  <Input
                    type="number"
                    min="0"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveTier"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-rose-600 focus:ring-rose-500 w-4 h-4"
                />
                <label htmlFor="isActiveTier" className="text-xs font-medium text-slate-700">
                  {t('admin.tickets.active_state')}
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button variant="outline" size="sm" type="button" onClick={resetForm} disabled={submitting}>
                  {t('states.cancel')}
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={submitting}>
                  {submitting ? t('states.loading') : t('states.save')}
                </Button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  )
}
