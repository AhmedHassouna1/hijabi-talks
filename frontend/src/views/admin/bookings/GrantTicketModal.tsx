import React, { useState, useEffect } from 'react'
import { Gift, Loader2 } from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Modal } from '../../../components/common/Modal'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Textarea } from '../../../components/common/Textarea'
import { Switch } from '../../../components/common/Switch'
import { Alert } from '../../../components/common/Alert'
import { eventsService } from '../../../api/events'
import { bookingsService } from '../../../api/bookings'
import type { Event } from '../../../types/events'
import type { TicketTier, Booking } from '../../../types/bookings'

interface GrantTicketModalProps {
  isOpen: boolean
  onClose: () => void
  onGranted: (booking: Booking) => void
}

export const GrantTicketModal: React.FC<GrantTicketModalProps> = ({
  isOpen,
  onClose,
  onGranted,
}) => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [events, setEvents] = useState<Event[]>([])
  const [loadingEvents, setLoadingEvents] = useState(false)
  const [tiers, setTiers] = useState<TicketTier[]>([])
  const [loadingTiers, setLoadingTiers] = useState(false)

  const [eventId, setEventId] = useState<string>('')
  const [tierId, setTierId] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [sendEmail, setSendEmail] = useState(true)

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const fetchEvents = async () => {
      setLoadingEvents(true)
      setError(null)
      try {
        const res = await eventsService.getAdminEvents({ per_page: 50 })
        setEvents(res.events || [])
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || 'Failed to load events')
      } finally {
        setLoadingEvents(false)
      }
    }

    fetchEvents()
  }, [isOpen])

  useEffect(() => {
    if (!eventId) {
      setTiers([])
      setTierId('')
      return
    }

    const fetchTiers = async () => {
      setLoadingTiers(true)
      setError(null)
      setTierId('')
      try {
        const data = await bookingsService.getAdminTicketTiers(Number(eventId), language)
        setTiers(data)
        const firstAvailable = data.find((item) => item.remaining_capacity > 0)
        if (firstAvailable) {
          setTierId(String(firstAvailable.id))
        }
      } catch (err: any) {
        setError(err.response?.data?.message || err.message || 'Failed to load ticket tiers')
      } finally {
        setLoadingTiers(false)
      }
    }

    fetchTiers()
  }, [eventId, language])

  const selectedTier = tiers.find((item) => String(item.id) === tierId)
  const maxQuantity = selectedTier ? Math.max(1, Math.min(50, selectedTier.remaining_capacity)) : 1

  const resetForm = () => {
    setEventId('')
    setTierId('')
    setQuantity(1)
    setCustomerName('')
    setCustomerEmail('')
    setCustomerPhone('')
    setNotes('')
    setSendEmail(true)
    setError(null)
  }

  const handleClose = () => {
    if (submitting) return
    resetForm()
    onClose()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!eventId || !tierId) return

    setSubmitting(true)
    setError(null)

    try {
      const booking = await bookingsService.grantComplimentaryTicket({
        event_id: Number(eventId),
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone: customerPhone.trim() || undefined,
        notes: notes.trim() || undefined,
        send_email: sendEmail,
        items: [
          {
            ticket_tier_id: Number(tierId),
            quantity,
          },
        ],
      })

      toast.success(t('events.bookings.grant_success'))
      resetForm()
      onGranted(booking)
      onClose()
    } catch (err: any) {
      const validationErrors = err.response?.data?.errors
      if (validationErrors) {
        const firstMsg = Object.values(validationErrors).flat()[0] as string
        setError(firstMsg || err.response?.data?.message || 'Validation failed')
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to grant ticket')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const eventOptions = events.map((ev) => ({
    value: String(ev.id),
    label: isRtl ? ev.title_ar : ev.title_en,
  }))

  const tierOptions = tiers.map((tier) => ({
    value: String(tier.id),
    label: `${isRtl ? tier.name_ar : tier.name_en} (${tier.remaining_capacity} ${t('events.bookings.grant_remaining')})`,
    disabled: tier.remaining_capacity <= 0,
  }))

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('events.bookings.grant_modal_title')}
      subtitle={t('events.bookings.grant_modal_subtitle')}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert variant="error">{error}</Alert>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label={t('events.bookings.grant_event_label')}
            placeholder={loadingEvents ? '...' : t('events.bookings.grant_event_placeholder')}
            options={eventOptions}
            value={eventId}
            onValueChange={(val) => setEventId(val)}
            searchable
            required
            disabled={loadingEvents || submitting}
          />

          <Select
            label={t('events.bookings.grant_tier_label')}
            placeholder={
              loadingTiers
                ? '...'
                : tiers.length === 0 && eventId
                  ? t('events.bookings.grant_no_tiers')
                  : t('events.bookings.grant_tier_placeholder')
            }
            options={tierOptions}
            value={tierId}
            onValueChange={(val) => {
              setTierId(val)
              setQuantity(1)
            }}
            required
            disabled={!eventId || loadingTiers || tiers.length === 0 || submitting}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label={t('events.bookings.grant_recipient_name')}
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            disabled={submitting}
          />

          <Input
            type="email"
            label={t('events.bookings.grant_recipient_email')}
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            required
            disabled={submitting}
          />

          <Input
            type="number"
            min={1}
            max={maxQuantity}
            label={t('events.bookings.grant_quantity_label')}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(maxQuantity, Number(e.target.value) || 1)))}
            required
            disabled={!tierId || submitting}
          />
        </div>

        <Input
          label={t('events.bookings.grant_recipient_phone')}
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          disabled={submitting}
        />

        <Textarea
          label={t('events.bookings.grant_notes_label')}
          placeholder={t('events.bookings.grant_notes_placeholder')}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          disabled={submitting}
        />

        <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
          <Switch
            checked={sendEmail}
            onChange={setSendEmail}
            label={t('events.bookings.grant_send_email')}
            description={t('events.bookings.grant_send_email_desc')}
            disabled={submitting}
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={submitting}
            className="rounded-xl"
          >
            {t('states.cancel')}
          </Button>

          <Button
            type="submit"
            variant="primary"
            disabled={submitting || !eventId || !tierId || !customerName.trim() || !customerEmail.trim()}
            className="rounded-xl"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('events.bookings.grant_submitting')}</span>
              </>
            ) : (
              <>
                <Gift className="w-4 h-4" />
                <span>{t('events.bookings.grant_submit')}</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
