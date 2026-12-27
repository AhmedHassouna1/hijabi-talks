import React, { useState, useEffect, useCallback } from 'react'
import {
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Calendar,
  User,
  Mail,
  Phone,
  RefreshCw,
  Copy,
  Check,
  Gift,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Button } from '../../../components/common/Button'
import { Badge } from '../../../components/common/Badge'
import { Input } from '../../../components/common/Input'
import { DataTable } from '../../../components/common/DataTable'
import { bookingsService } from '../../../api/bookings'
import { GrantTicketModal } from './GrantTicketModal'
import type { Booking, BookingStats } from '../../../types/bookings'

export const AdminBookingsListView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [complimentaryFilter, setComplimentaryFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [stats, setStats] = useState<BookingStats>({
    total: 0,
    confirmed: 0,
    pending: 0,
    cancelled: 0,
    complimentary: 0,
    total_sales: 0,
  })

  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null)
  const [isGrantModalOpen, setIsGrantModalOpen] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)
  const [copied, setCopied] = useState(false)

  const loadBookings = useCallback(async () => {
    setLoading(true)
    try {
      const data = await bookingsService.getAdminBookings({
        status: statusFilter || undefined,
        is_complimentary: complimentaryFilter || undefined,
        search: search.trim() || undefined,
        page: currentPage,
        per_page: 15,
      })
      setBookings(data.bookings)
      setTotalPages(data.pagination.last_page)
      if (data.stats) {
        setStats(data.stats)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, complimentaryFilter, search, currentPage, toast])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    setUpdatingStatus(true)
    try {
      const updated = await bookingsService.updateAdminBookingStatus(bookingId, newStatus)
      toast.success(isRtl ? 'تم تحديث حالة الحجز بنجاح' : 'Booking status updated')
      setSelectedBooking(updated)
      await loadBookings()
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Status update failed')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isBookingEventEnded = (item: Booking): boolean => {
    return Boolean(
      item.event?.status === 'completed' ||
      (item.event?.end_date && new Date(item.event.end_date).getTime() < Date.now())
    )
  }

  const getStatusBadge = (status: string, label: string) => {
    switch (status) {
      case 'confirmed':
        return <Badge variant="success">{label}</Badge>
      case 'pending':
        return <Badge variant="warning">{label}</Badge>
      case 'cancelled':
        return <Badge variant="error">{label}</Badge>
      default:
        return <Badge variant="neutral">{label}</Badge>
    }
  }

  const columns = [
    {
      key: 'booking_number',
      header: t('events.bookings.booking_number'),
      render: (item: Booking) => (
        <div className="font-mono font-bold text-xs text-brand-700 flex items-center gap-1.5">
          <span>{item.booking_number}</span>
        </div>
      ),
    },
    {
      key: 'customer',
      header: t('events.bookings.customer'),
      render: (item: Booking) => (
        <div className="text-xs space-y-0.5">
          <div className="font-bold text-slate-800">{item.customer_name}</div>
          <div className="text-slate-400 font-mono text-[11px]">{item.customer_email}</div>
          {item.customer_phone && <div className="text-slate-400 text-[10px]">{item.customer_phone}</div>}
        </div>
      ),
    },
    {
      key: 'event',
      header: t('events.bookings.event'),
      render: (item: Booking) => (
        <div className="flex flex-col items-start gap-1 max-w-[220px]">
          <div className="text-xs font-semibold text-slate-800 line-clamp-1">
            {item.event?.title || `Event #${item.event_id}`}
          </div>
          {isBookingEventEnded(item) && (
            <Badge variant="neutral" className="text-[10px] px-1.5 py-0.5">
              {t('events.bookings.event_ended_badge')}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'tickets_count',
      header: t('events.bookings.tickets'),
      render: (item: Booking) => (
        <div className="text-xs">
          <span className="font-bold text-slate-900">{item.total_quantity}</span>
          <span className="text-slate-400 ms-1 text-[11px]">{isRtl ? 'مقاعد' : 'seats'}</span>
        </div>
      ),
    },
    {
      key: 'total_amount',
      header: t('events.bookings.amount'),
      render: (item: Booking) => (
        <div className="flex flex-col items-start gap-1">
          <div className="text-xs font-black text-brand-700">
            ${item.total_amount.toFixed(2)}
          </div>
          {item.is_complimentary && (
            <Badge variant="info" className="text-[10px] px-1.5 py-0.5">
              {t('events.bookings.complimentary_badge')}
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: t('events.bookings.status'),
      render: (item: Booking) => getStatusBadge(item.status, item.status_label),
    },
    {
      key: 'created_at',
      header: t('events.bookings.date'),
      render: (item: Booking) => (
        <div className="text-[11px] text-slate-500">
          {new Date(item.created_at).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      ),
    },
    {
      key: 'actions',
      header: t('states.actions'),
      render: (item: Booking) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            title={t('events.bookings.view_details')}
            onClick={() => setSelectedBooking(item)}
          >
            <Eye className="w-3.5 h-3.5" />
          </Button>

          {item.status === 'pending' && (
            <Button
              size="sm"
              variant="outline"
              className="p-1.5 h-auto rounded-lg text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200"
              title={t('events.bookings.confirm_booking')}
              onClick={() => handleUpdateStatus(item.id, 'confirmed')}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
            </Button>
          )}

          {(item.status === 'pending' || item.status === 'confirmed') && (
            <Button
              size="sm"
              variant="outline"
              className="p-1.5 h-auto rounded-lg text-brand-600 hover:bg-brand-50 hover:border-brand-200"
              title={t('events.bookings.cancel_booking')}
              onClick={() => {
                if (window.confirm(isRtl ? 'هل أنت متأكد من إلغاء هذا الحجز وإعادة المقاعد إلى السعة المتاحة؟' : 'Cancel this reservation and release seats?')) {
                  handleUpdateStatus(item.id, 'cancelled')
                }
              }}
            >
              <XCircle className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{t('events.bookings.title')}</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{t('events.bookings.subtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            onClick={() => setIsGrantModalOpen(true)}
            variant="primary"
            size="sm"
            className="rounded-xl"
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{t('events.bookings.grant_button')}</span>
          </Button>

          <Button
            onClick={loadBookings}
            variant="outline"
            size="sm"
            className="rounded-xl"
            disabled={loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{isRtl ? 'تحديث السجلات' : 'Refresh'}</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-slate-400">{t('events.bookings.stat_total')}</div>
          <div className="text-2xl font-black text-slate-900">{stats.total}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-emerald-600">{t('events.bookings.stat_confirmed')}</div>
          <div className="text-2xl font-black text-emerald-700">{stats.confirmed}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-amber-600">{t('events.bookings.stat_pending')}</div>
          <div className="text-2xl font-black text-amber-700">{stats.pending}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-brand-500">{t('events.bookings.stat_cancelled')}</div>
          <div className="text-2xl font-black text-brand-600">{stats.cancelled}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-brand-600">{t('events.bookings.stat_complimentary')}</div>
          <div className="text-2xl font-black text-brand-700">{stats.complimentary ?? 0}</div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-brand-900 to-brand-950 text-white p-4 rounded-2xl shadow-sm space-y-1">
          <div className="text-xs font-semibold text-brand-200">{t('events.bookings.stat_sales')}</div>
          <div className="text-2xl font-black text-amber-300">${stats.total_sales.toFixed(2)}</div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto start-3 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            placeholder={t('events.bookings.search_placeholder')}
            className="ps-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto text-xs">
            {[
              { id: '', label: t('events.bookings.filter_all') },
              { id: 'false', label: t('events.bookings.filter_paid') },
              { id: 'true', label: t('events.bookings.filter_complimentary') },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setComplimentaryFilter(tab.id)
                  setCurrentPage(1)
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  complimentaryFilter === tab.id
                    ? 'bg-white text-brand-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl overflow-x-auto text-xs">
          {[
            { id: '', label: t('states.filter_all') },
            { id: 'confirmed', label: isRtl ? 'المؤكدة' : 'Confirmed' },
            { id: 'pending', label: isRtl ? 'قيد الانتظار' : 'Pending' },
            { id: 'cancelled', label: isRtl ? 'الملغاة' : 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id)
                setCurrentPage(1)
              }}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        </div>
      </div>

      <DataTable
        data={bookings}
        columns={columns}
        isLoading={loading}
        emptyMessage={t('events.bookings.empty')}
        emptySubtitle={isRtl ? 'لم يتم العثور على أي حجوزات تطابق معايير البحث.' : 'No reservations matching criteria.'}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        keyExtractor={(item) => item.id}
      />

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8"
          >

            <div className="bg-gradient-to-r from-brand-900 to-brand-950 p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">{t('events.bookings.view_details')}</h3>
                <div className="flex items-center gap-2 mt-1 font-mono text-xs text-brand-200">
                  <span>{selectedBooking.booking_number}</span>
                  <button
                    onClick={() => copyText(selectedBooking.booking_number)}
                    className="hover:text-white"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                onClick={() => setSelectedBooking(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6 text-xs sm:text-sm">

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div>
                  <div className="text-slate-400 text-xs">{t('events.bookings.event')}</div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5">
                    <span className="font-bold text-slate-800 text-sm">
                      {selectedBooking.event?.title || `Event #${selectedBooking.event_id}`}
                    </span>
                    {isBookingEventEnded(selectedBooking) && (
                      <Badge variant="neutral" className="text-[10px] px-2 py-0.5">
                        {t('events.bookings.event_ended_badge')}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-end">
                  <div className="text-slate-400 text-xs">{t('events.bookings.status')}</div>
                  <div className="mt-1 flex items-center justify-end gap-1.5">
                    {selectedBooking.is_complimentary && (
                      <Badge variant="info">{t('events.bookings.complimentary_badge')}</Badge>
                    )}
                    {getStatusBadge(selectedBooking.status, selectedBooking.status_label)}
                  </div>
                  {selectedBooking.is_complimentary && selectedBooking.granted_by_name && (
                    <div className="text-[11px] text-slate-500 mt-1">
                      {t('events.bookings.granted_by')}: {selectedBooking.granted_by_name}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-700">{t('events.bookings.customer')}</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl border border-slate-200/80 bg-white">
                  <div className="flex items-center gap-2 text-slate-700">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selectedBooking.customer_name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{selectedBooking.customer_email}</span>
                  </div>
                  {selectedBooking.customer_phone && (
                    <div className="flex items-center gap-2 text-slate-700">
                      <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{selectedBooking.customer_phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-slate-700">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      {new Date(selectedBooking.created_at).toLocaleString(isRtl ? 'ar-SA' : 'en-US')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-slate-700">{t('booking.order_summary')}</div>
                <div className="border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
                  {selectedBooking.items.map((item) => (
                    <div key={item.id} className="p-3.5 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-800">{item.tier_name || 'Ticket Tier'}</div>
                        <div className="text-slate-400 text-xs">
                          ${item.unit_price} × {item.quantity}
                        </div>
                      </div>
                      <div className="font-black text-slate-900">${item.subtotal.toFixed(2)}</div>
                    </div>
                  ))}

                  <div className="p-3.5 bg-slate-50 flex items-center justify-between font-bold">
                    <span>{t('booking.total_amount')}</span>
                    <span className="text-base text-brand-700 font-black">
                      ${selectedBooking.total_amount.toFixed(2)} {selectedBooking.currency}
                    </span>
                  </div>
                </div>
              </div>

              {selectedBooking.notes && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs">
                  <strong>{t('booking.notes')}:</strong> {selectedBooking.notes}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {selectedBooking.status === 'pending' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'confirmed')}
                      disabled={updatingStatus}
                      className="bg-emerald-600 hover:bg-emerald-700 rounded-xl"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t('events.bookings.confirm_booking')}</span>
                    </Button>
                  )}

                  {selectedBooking.status !== 'cancelled' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateStatus(selectedBooking.id, 'cancelled')}
                      disabled={updatingStatus}
                      className="text-brand-600 hover:bg-brand-50 border-brand-200 rounded-xl"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{t('events.bookings.cancel_booking')}</span>
                    </Button>
                  )}
                </div>

                <Button variant="outline" size="sm" onClick={() => setSelectedBooking(null)} className="rounded-xl">
                  {t('states.cancel')}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      <GrantTicketModal
        isOpen={isGrantModalOpen}
        onClose={() => setIsGrantModalOpen(false)}
        onGranted={(booking) => {
          setSelectedBooking(booking)
          loadBookings()
        }}
      />
    </div>
  )
}
