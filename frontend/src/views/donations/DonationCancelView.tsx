import React from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { XCircle, RotateCcw, Home } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'

export const DonationCancelView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const donationNumber = searchParams.get('donation_number')
  const { t } = useLanguage()

  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center"
      >
        <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-5">
          <XCircle className="w-9 h-9" />
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">
          {t('donations.cancel_title')}
        </h1>
        <p className="text-sm text-slate-600 mb-4">{t('donations.cancel_subtitle')}</p>

        {donationNumber && (
          <div className="text-xs font-mono text-slate-500 bg-slate-50 py-2 px-3 rounded-lg mb-6 inline-block">
            {t('donations.reference')}: {donationNumber}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <Link to="/donate">
            <Button variant="primary">
              <RotateCcw className="w-4 h-4 me-2" />
              <span>{t('donations.try_again')}</span>
            </Button>
          </Link>
          <Link to="/">
            <Button variant="outline">
              <Home className="w-4 h-4 me-2" />
              <span>{t('donations.back_home')}</span>
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
