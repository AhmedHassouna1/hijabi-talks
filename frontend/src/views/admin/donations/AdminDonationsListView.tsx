import React, { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  HeartHandshake,
  DollarSign,
  Calendar,
  TrendingUp,
  Search,
  Eye,
  Mail,
  Users,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Select } from '../../../components/common/Select'
import { donationsService } from '../../../api/donations'
import type { Donation, DonationStats } from '../../../types/donation'
import { Badge } from '../../../components/common/Badge'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Modal } from '../../../components/common/Modal'
import { Skeleton } from '../../../components/common/Skeleton'
import { Alert } from '../../../components/common/Alert'
import { useToast } from '../../../components/common/Toast'

export const AdminDonationsListView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()

  const [donations, setDonations] = useState<Donation[]>([])
  const [stats, setStats] = useState<DonationStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null)
  const [resending, setResending] = useState(false)

  const fetchDonations = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await donationsService.getAdminDonations({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        page,
        per_page: 12,
      })
      setDonations(res.donations)
      setStats(res.stats)
      setLastPage(res.pagination.last_page)
    } catch (err: any) {
      setError(err.response?.data?.message || t('states.error'))
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter, page, t])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDonations()
    }, 250)
    return () => clearTimeout(timer)
  }, [fetchDonations])

  const handleResendReceipt = async (donation: Donation) => {
    setResending(true)
    try {
      const updated = await donationsService.resendReceipt(donation.id)
      setSelectedDonation(updated)
      setDonations((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
      toast.success(t('donations.admin.receipt_resent'))
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setResending(false)
    }
  }

  const getBadgeVariant = (color?: string): 'success' | 'warning' | 'error' | 'neutral' => {
    if (color === 'success' || color === 'warning' || color === 'error' || color === 'neutral') {
      return color
    }
    return 'neutral'
  }

  const formatDate = (iso?: string | null) => {
    if (!iso) return '—'
    return new Date(iso).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <HeartHandshake className="w-6 h-6 text-brand-700" />
            <span>{t('donations.admin.title')}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('donations.admin.subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !stats ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                <span>{t('donations.admin.total_amount')}</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                ${(stats?.total_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" />
                <span>
                  {stats?.unique_donors_count ?? 0} {t('donations.admin.unique_donors')}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                <span>{t('donations.admin.completed_count')}</span>
                <HeartHandshake className="w-4 h-4 text-brand-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {stats?.completed_count ?? 0}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                <span>{t('donations.admin.this_month')}</span>
                <Calendar className="w-4 h-4 text-brand-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                ${(stats?.this_month_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <div className="flex items-center justify-between text-slate-500 text-xs font-medium mb-2">
                <span>{t('donations.admin.average_amount')}</span>
                <TrendingUp className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                ${(stats?.average_amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </motion.div>
          </>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto start-3 pointer-events-none" />
          <Input
            value={search}
            onChange={(e) => {
              setPage(1)
              setSearch(e.target.value)
            }}
            placeholder={t('donations.admin.search_placeholder')}
            className="ps-9"
          />
        </div>

        <div className="w-full sm:w-48">
          <Select
            size="sm"
            value={statusFilter}
            onChange={(e) => {
              setPage(1)
              setStatusFilter(e.target.value)
            }}
            options={[
              { value: '', label: t('donations.admin.all_statuses') },
              { value: 'completed', label: language === 'ar' ? 'مكتمل' : 'Completed' },
              { value: 'pending', label: language === 'ar' ? 'قيد المعالجة' : 'Pending' },
              { value: 'failed', label: language === 'ar' ? 'فاشل' : 'Failed' },
              { value: 'refunded', label: language === 'ar' ? 'مسترجع' : 'Refunded' },
            ]}
          />
        </div>
      </div>

      {error && (
        <Alert variant="error" title={t('states.error')}>
          {error}
        </Alert>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : donations.length === 0 ? (
          <div className="p-12 text-center">
            <HeartHandshake className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-800">{t('donations.admin.empty_title')}</h3>
            <p className="text-xs text-slate-500 mt-1">{t('donations.admin.empty_desc')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 text-start">{t('donations.admin.col_reference')}</th>
                  <th className="py-3.5 px-4 text-start">{t('donations.admin.col_donor')}</th>
                  <th className="py-3.5 px-4 text-start">{t('donations.admin.col_amount')}</th>
                  <th className="py-3.5 px-4 text-start">{t('donations.admin.col_status')}</th>
                  <th className="py-3.5 px-4 text-start">{t('donations.admin.col_date')}</th>
                  <th className="py-3.5 px-4 text-end">{t('donations.admin.col_actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donations.map((donation) => (
                  <tr key={donation.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-brand-800">
                      {donation.donation_number}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900">
                        {donation.donor_name}
                        {donation.is_anonymous && (
                          <span className="ms-2 text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                            {t('donations.anonymous_label')}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500">{donation.donor_email}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ${donation.amount.toFixed(2)} {donation.currency}
                    </td>
                    <td className="py-3.5 px-4">
                      <Badge variant={getBadgeVariant(donation.status_color)} dot>
                        {language === 'ar' ? donation.status_label_ar : donation.status_label_en}
                      </Badge>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-500">
                      {formatDate(donation.completed_at || donation.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-end">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDonation(donation)}
                      >
                        <Eye className="w-4 h-4 me-1" />
                        <span>{t('states.view')}</span>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {lastPage > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>
              {page} / {lastPage}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {language === 'ar' ? 'السابق' : 'Prev'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= lastPage}
                onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
              >
                {language === 'ar' ? 'التالي' : 'Next'}
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedDonation)}
        onClose={() => setSelectedDonation(null)}
        title={t('donations.admin.details_title')}
        subtitle={selectedDonation?.donation_number}
        maxWidth="lg"
        footer={
          selectedDonation?.status === 'completed' ? (
            <Button
              variant="primary"
              size="sm"
              disabled={resending}
              onClick={() => selectedDonation && handleResendReceipt(selectedDonation)}
            >
              <Mail className="w-4 h-4 me-1.5" />
              <span>{t('donations.admin.resend_receipt')}</span>
            </Button>
          ) : null
        }
      >
        {selectedDonation && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/70">
              <div>
                <div className="text-xs text-slate-500">{t('donations.donor_label')}</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {selectedDonation.donor_name}
                </div>
                <div className="text-xs text-slate-500">{selectedDonation.donor_email}</div>
                {selectedDonation.donor_phone && (
                  <div className="text-xs text-slate-500">{selectedDonation.donor_phone}</div>
                )}
              </div>
              <div>
                <div className="text-xs text-slate-500">{t('donations.amount_paid')}</div>
                <div className="text-lg font-extrabold text-brand-800 mt-0.5">
                  ${selectedDonation.amount.toFixed(2)} {selectedDonation.currency}
                </div>
                <div className="mt-1">
                  <Badge variant={getBadgeVariant(selectedDonation.status_color)} dot>
                    {language === 'ar'
                      ? selectedDonation.status_label_ar
                      : selectedDonation.status_label_en}
                  </Badge>
                </div>
              </div>
            </div>

            {selectedDonation.message && (
              <div className="p-3.5 rounded-xl bg-brand-50/60 border border-brand-100">
                <div className="text-xs font-semibold text-brand-800 mb-1">
                  {t('donations.admin.message_label')}
                </div>
                <p className="text-slate-700 text-xs leading-relaxed">
                  {selectedDonation.message}
                </p>
              </div>
            )}

            <div className="text-xs text-slate-500 space-y-1.5 border-t border-slate-100 pt-3">
              <div className="flex justify-between">
                <span>{t('donations.admin.receipt_sent_at')}</span>
                <span className="font-medium text-slate-700">
                  {selectedDonation.receipt_sent_at
                    ? formatDate(selectedDonation.receipt_sent_at)
                    : t('donations.admin.not_sent')}
                </span>
              </div>
              {selectedDonation.stripe_session_id && (
                <div className="flex justify-between">
                  <span>{t('donations.admin.stripe_session')}</span>
                  <span className="font-mono text-slate-700">
                    {selectedDonation.stripe_session_id}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
