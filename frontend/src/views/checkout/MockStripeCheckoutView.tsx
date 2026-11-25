import React, { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CreditCard, Lock, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Input } from '../../components/common/Input'
import { checkoutService } from '../../api/checkout'

export const MockStripeCheckoutView: React.FC = () => {
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session_id') || ''
  const bookingNumber = searchParams.get('booking_number') || ''
  const navigate = useNavigate()
  const { language } = useLanguage()
  const isRtl = language === 'ar'

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sessionId) {
      setError('Invalid checkout session')
      return
    }

    setLoading(true)
    setError(null)
    try {
      await checkoutService.mockComplete(sessionId)
      navigate(`/checkout/success?session_id=${sessionId}`)
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Payment simulation failed')
      setLoading(false)
    }
  }

  const handleCancel = () => {
    navigate(`/checkout/cancel?booking_number=${bookingNumber}`)
  }

  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Stripe Header */}
        <div className="bg-[#635bff] p-6 text-white text-center space-y-1 relative">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Stripe Test Mode (Sandbox)</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight">Hijabi Talks Events</h2>
          <div className="text-xs text-white/80 font-mono">Ref: {bookingNumber}</div>
        </div>

        {/* Card Form */}
        <form onSubmit={handlePay} className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isRtl ? 'رقم البطاقة الائتمانية' : 'Card information'}
              </label>
              <div className="relative">
                <Input
                  type="text"
                  defaultValue="4242 •••• •••• 4242"
                  disabled
                  className="bg-slate-50 font-mono text-slate-600"
                />
                <CreditCard className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto end-3" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {isRtl ? 'تاريخ الانتهاء' : 'Expiry'}
                </label>
                <Input type="text" defaultValue="12 / 28" disabled className="bg-slate-50 font-mono text-slate-600" />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">CVC</label>
                <Input type="text" defaultValue="123" disabled className="bg-slate-50 font-mono text-slate-600" />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {isRtl ? 'اسم صاحب البطاقة' : 'Cardholder name'}
              </label>
              <Input type="text" defaultValue="Test Customer" className="font-medium" />
            </div>
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={loading}
              className="w-full bg-[#635bff] hover:bg-[#534be0] rounded-xl font-bold shadow-md shadow-[#635bff]/20 py-3"
            >
              <ShieldCheck className="w-4 h-4 me-1.5" />
              <span>{loading ? (isRtl ? 'جاري معالجة الدفع...' : 'Processing Payment...') : (isRtl ? 'تأكيد ودفع العملية' : 'Pay & Confirm')}</span>
            </Button>
          </div>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
            >
              {isRtl ? 'إلغاء والعودة إلى المنصة' : 'Cancel and return to store'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
