import React, { useState, useEffect, useCallback } from 'react'
import {
  Search,
  Eye,
  RefreshCw,
  RotateCcw,
  CreditCard,
  Copy,
  Check,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Button } from '../../../components/common/Button'
import { Badge } from '../../../components/common/Badge'
import { Input } from '../../../components/common/Input'
import { DataTable } from '../../../components/common/DataTable'
import { paymentsService } from '../../../api/payments'
import type { Payment, PaymentStats } from '../../../types/payments'

export const AdminPaymentsListView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const [stats, setStats] = useState<PaymentStats>({
    total_revenue: 0,
    succeeded_count: 0,
    pending_count: 0,
    failed_count: 0,
    refunded_count: 0,
  })

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [refunding, setRefunding] = useState(false)
  const [copied, setCopied] = useState(false)

  const loadPayments = useCallback(async () => {
    setLoading(true)
    try {
      const data = await paymentsService.getAdminPayments({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        page: currentPage,
        per_page: 15,
      })
      setPayments(data.payments)
      setTotalPages(data.pagination.last_page)
      if (data.stats) {
        setStats(data.stats)
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to load payments')
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search, currentPage, toast])

  useEffect(() => {
    loadPayments()
  }, [loadPayments])

  const handleRefund = async (paymentId: number) => {
    if (!window.confirm(t('admin.payments.confirm_refund'))) return

    setRefunding(true)
    try {
      const updated = await paymentsService.refundAdminPayment(paymentId)
      toast.success(isRtl ? 'تم استرداد المبلغ وإلغاء التذاكر بنجاح' : 'Payment refunded and tickets cancelled')
      setSelectedPayment(updated)
      await loadPayments()
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Refund failed')
    } finally {
      setRefunding(false)
    }
  }

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const getStatusBadge = (status: string, label: string) => {
    switch (status) {
      case 'succeeded':
        return <Badge variant="success">{label}</Badge>
      case 'pending':
        return <Badge variant="warning">{label}</Badge>
      case 'failed':
        return <Badge variant="error">{label}</Badge>
      case 'refunded':
        return <Badge variant="neutral">{label}</Badge>
      default:
        return <Badge variant="neutral">{label}</Badge>
    }
  }

  const columns = [
    {
      key: 'id',
      header: '#',
      render: (item: Payment) => <span className="font-mono text-xs text-slate-400">#{item.id}</span>,
    },
    {
      key: 'booking',
      header: t('admin.payments.booking'),
      render: (item: Payment) => (
        <div className="text-xs space-y-0.5">
          <div className="font-mono font-bold text-rose-700">{item.booking_number || 'N/A'}</div>
          <div className="text-slate-600 font-medium">{item.customer_name}</div>
          <div className="text-slate-400 text-[10px]">{item.customer_email}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      header: t('admin.payments.amount'),
      render: (item: Payment) => (
        <div className="text-sm font-black text-slate-900">
          ${item.amount.toFixed(2)} <span className="text-[10px] text-slate-400 font-normal">{item.currency}</span>
        </div>
      ),
    },
    {
      key: 'method',
      header: t('admin.payments.method'),
      render: (item: Payment) => (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
          <CreditCard className="w-3.5 h-3.5 text-[#635bff]" />
          <span className="capitalize">{item.payment_method}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: t('admin.payments.status'),
      render: (item: Payment) => getStatusBadge(item.status, item.status_label),
    },
    {
      key: 'date',
      header: t('admin.payments.date'),
      render: (item: Payment) => (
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
      render: (item: Payment) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-slate-600 hover:text-slate-900"
            title={t('states.view')}
            onClick={() => setSelectedPayment(item)}
          >
            <Eye className="w-3.5 h-3.5" />
          </Button>

          {item.status === 'succeeded' && (
            <Button
              size="sm"
              variant="outline"
              className="p-1.5 h-auto rounded-lg text-amber-700 hover:bg-amber-50 hover:border-amber-200"
              title={t('admin.payments.refund_button')}
              onClick={() => handleRefund(item.id)}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{t('admin.payments.title')}</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{t('admin.payments.subtitle')}</p>
        </div>

        <Button
          onClick={loadPayments}
          variant="outline"
          size="sm"
          className="rounded-xl"
          disabled={loading}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{isRtl ? 'تحديث السجلات' : 'Refresh'}</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-emerald-800 to-teal-900 text-white p-4 rounded-2xl shadow-sm space-y-1">
          <div className="text-xs font-semibold text-emerald-200">{t('admin.payments.stat_revenue')}</div>
          <div className="text-2xl font-black text-white">${stats.total_revenue.toFixed(2)}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-emerald-600">{t('admin.payments.stat_succeeded')}</div>
          <div className="text-2xl font-black text-emerald-700">{stats.succeeded_count}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-amber-600">{t('admin.payments.stat_pending')}</div>
          <div className="text-2xl font-black text-amber-700">{stats.pending_count}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-rose-500">{t('admin.payments.stat_failed')}</div>
          <div className="text-2xl font-black text-rose-600">{stats.failed_count}</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs space-y-1">
          <div className="text-xs font-semibold text-slate-400">{t('admin.payments.stat_refunded')}</div>
          <div className="text-2xl font-black text-slate-700">{stats.refunded_count}</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto start-3 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setCurrentPage(1)
            }}
            placeholder={t('admin.payments.search_placeholder')}
            className="ps-9"
          />
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto overflow-x-auto text-xs">
          {[
            { id: '', label: t('states.filter_all') },
            { id: 'succeeded', label: isRtl ? 'الناجحة' : 'Succeeded' },
            { id: 'pending', label: isRtl ? 'قيد الانتظار' : 'Pending' },
            { id: 'refunded', label: isRtl ? 'المسترجعة' : 'Refunded' },
            { id: 'failed', label: isRtl ? 'الفاشلة' : 'Failed' },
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

      {/* DataTable */}
      <DataTable
        data={payments}
        columns={columns}
        isLoading={loading}
        emptyMessage={t('admin.payments.empty')}
        emptySubtitle={isRtl ? 'لا توجد عمليات تطابق البحث.' : 'No transactions matching query.'}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        keyExtractor={(item) => item.id}
      />

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-8"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-6 text-white flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">{isRtl ? 'تفاصيل المعاملة المالية' : 'Transaction Details'}</h3>
                <div className="text-xs text-slate-400 font-mono mt-0.5">#{selectedPayment.id}</div>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs sm:text-sm">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div>
                  <div className="text-xs text-slate-400 font-semibold">{t('admin.payments.amount')}</div>
                  <div className="text-2xl font-black text-rose-700 mt-1">
                    ${selectedPayment.amount.toFixed(2)} {selectedPayment.currency}
                  </div>
                </div>

                <div>{getStatusBadge(selectedPayment.status, selectedPayment.status_label)}</div>
              </div>

              {/* Stripe Session & IDs */}
              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100 font-mono text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] font-sans">
                    {t('admin.payments.session_id')}:
                  </span>
                  <div className="flex items-center justify-between text-slate-700 mt-0.5">
                    <span className="truncate max-w-[320px]">{selectedPayment.stripe_session_id || 'N/A'}</span>
                    {selectedPayment.stripe_session_id && (
                      <button onClick={() => copyText(selectedPayment.stripe_session_id!)} className="hover:text-rose-700">
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                </div>

                {selectedPayment.stripe_payment_intent_id && (
                  <div className="pt-2 border-t border-slate-200/60">
                    <span className="text-slate-400 block text-[10px] font-sans">Payment Intent ID:</span>
                    <span className="text-slate-700">{selectedPayment.stripe_payment_intent_id}</span>
                  </div>
                )}
              </div>

              {/* Customer details */}
              <div className="space-y-1.5 p-4 rounded-2xl border border-slate-200/80">
                <div className="font-bold text-slate-800">{selectedPayment.customer_name}</div>
                <div className="text-slate-500 text-xs font-mono">{selectedPayment.customer_email}</div>
                <div className="text-slate-400 text-xs">
                  {t('admin.payments.booking')}: <strong>{selectedPayment.booking_number}</strong>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                {selectedPayment.status === 'succeeded' ? (
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleRefund(selectedPayment.id)}
                    disabled={refunding}
                    className="rounded-xl"
                  >
                    <RotateCcw className="w-3.5 h-3.5 me-1.5" />
                    <span>{refunding ? t('states.loading') : t('admin.payments.refund_button')}</span>
                  </Button>
                ) : <div />}

                <Button variant="outline" size="sm" onClick={() => setSelectedPayment(null)} className="rounded-xl">
                  {t('states.cancel')}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
