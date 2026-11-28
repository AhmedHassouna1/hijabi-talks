import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Printer, HeartHandshake, Home } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { donationsService } from '../../api/donations'
import type { Donation } from '../../types/donation'
import { Button } from '../../components/common/Button'
import { Alert } from '../../components/common/Alert'
import { Skeleton } from '../../components/common/Skeleton'

export const DonationSuccessView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id') || ''
  const { t, language } = useLanguage()

  const [donation, setDonation] = useState<Donation | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!sessionId) {
      setError(t('states.error'))
      setLoading(false)
      return
    }

    let active = true
    donationsService
      .verifySession(sessionId)
      .then((data) => {
        if (active) setDonation(data)
      })
      .catch((err: any) => {
        if (active) {
          setError(err.response?.data?.message || t('states.error'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sessionId, t])

  return (
    <div className="min-h-[75vh] bg-slate-50 py-14 px-4">
      <div className="max-w-xl mx-auto">
        {loading ? (
          <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-4">
            <Skeleton className="h-14 w-14 rounded-full mx-auto" />
            <Skeleton className="h-6 w-2/3 mx-auto" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        ) : error || !donation ? (
          <Alert variant="error" title={t('states.error')}>
            {error || t('states.empty')}
          </Alert>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
              {t('donations.success_title')}
            </h1>
            <p className="text-sm text-slate-600 mb-6">{t('donations.success_subtitle')}</p>

            <div className="bg-slate-50 rounded-2xl border border-slate-200/80 p-5 text-start space-y-3 mb-6">
              <div className="flex justify-between items-center text-sm border-b border-slate-200/70 pb-2.5">
                <span className="text-slate-500">{t('donations.reference')}</span>
                <span className="font-mono font-bold text-brand-800">{donation.donation_number}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-200/70 pb-2.5">
                <span className="text-slate-500">{t('donations.amount_paid')}</span>
                <span className="font-bold text-slate-900">
                  ${donation.amount.toFixed(2)} {donation.currency}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-slate-200/70 pb-2.5">
                <span className="text-slate-500">{t('donations.donor_label')}</span>
                <span className="font-medium text-slate-800">
                  {donation.is_anonymous ? t('donations.anonymous_label') : donation.donor_name}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">{t('donations.date_label')}</span>
                <span className="text-slate-700">
                  {new Date(donation.completed_at || donation.created_at).toLocaleDateString(
                    language === 'ar' ? 'ar-EG' : 'en-US'
                  )}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="w-4 h-4 me-2" />
                <span>{t('donations.print_receipt')}</span>
              </Button>
              <Link to="/donate">
                <Button variant="primary">
                  <HeartHandshake className="w-4 h-4 me-2" />
                  <span>{t('donations.donate_again')}</span>
                </Button>
              </Link>
              <Link to="/">
                <Button variant="secondary">
                  <Home className="w-4 h-4 me-2" />
                  <span>{t('donations.back_home')}</span>
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
