import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, KeyRound, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react'
import { authService } from '../../api/auth'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { BrandLogo } from '../../components/common/BrandLogo'
import type { ApiError } from '../../types/api'

export const ForgotPasswordView: React.FC = () => {
  const { t } = useLanguage()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [generatedToken, setGeneratedToken] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setGeneratedToken(null)

    try {
      const response = await authService.forgotPassword({ email })
      if (response.data.reset_token) {
        setGeneratedToken(response.data.reset_token)
      }
    } catch (err: unknown) {
      const apiErr = err as ApiError
      setError(apiErr.message || t('states.error'))
    } finally {
      setIsLoading(false)
    }
  }

  const proceedToReset = () => {
    navigate(`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(generatedToken || '')}`)
  }

  return (
    <div className="max-w-md w-full mx-auto px-4 py-8">
      <div className="flex justify-center mb-5">
        <BrandLogo variant="center" size="lg" alt={t('app.title')} className="h-24" />
      </div>
      <Card
        title={t('auth.forgot_password_title')}
        subtitle={t('auth.forgot_password_subtitle')}
        className="shadow-lg border-slate-200"
      >
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">{error}</div>
          </div>
        )}

        {generatedToken ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>{t('auth.reset_token_received')}</span>
              </div>
              <div className="font-mono text-[11px] p-2.5 rounded-lg bg-white border border-emerald-300 break-all select-all">
                {generatedToken}
              </div>
            </div>

            <Button
              variant="primary"
              onClick={proceedToReset}
              rightIcon={<ArrowRight className="w-4 h-4" />}
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800"
            >
              {t('auth.copy_token')}
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t('auth.email')}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all bg-white"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              isLoading={isLoading}
              leftIcon={<KeyRound className="w-4 h-4" />}
              className="w-full py-2.5 mt-2 bg-brand-700 hover:bg-brand-800"
            >
              {isLoading ? t('states.loading') : t('auth.send_reset_token')}
            </Button>
          </form>
        )}

        <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-600">
          <Link
            to="/login"
            className="font-bold text-brand-700 hover:text-brand-800 transition-colors"
          >
            {t('auth.back_to_login')}
          </Link>
        </div>
      </Card>
    </div>
  )
}
