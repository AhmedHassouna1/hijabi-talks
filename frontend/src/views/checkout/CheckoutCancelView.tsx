import React from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { XCircle, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'

export const CheckoutCancelView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const bookingNumber = searchParams.get('booking_number')
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const BackIcon = isRtl ? ChevronRight : ChevronLeft

  return (
    <div className="max-w-lg mx-auto my-16 px-4 text-center">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl space-y-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
          <XCircle className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {t('checkout.cancel_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {t('checkout.cancel_desc')}
          </p>
        </div>

        {bookingNumber && (
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 font-mono text-xs text-slate-700">
            {t('booking.booking_number')}: <strong>{bookingNumber}</strong>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {bookingNumber && (
            <Link to={`/bookings/${bookingNumber}`} className="w-full sm:w-auto">
              <Button variant="primary" size="md" className="w-full sm:w-auto rounded-xl">
                <RefreshCw className="w-4 h-4 me-1.5" />
                <span>{t('checkout.retry_button')}</span>
              </Button>
            </Link>
          )}

          <Link to="/events" className="w-full sm:w-auto">
            <Button variant="outline" size="md" className="w-full sm:w-auto rounded-xl">
              <BackIcon className="w-4 h-4 me-1.5" />
              <span>{t('booking.back_to_event')}</span>
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  )
}
