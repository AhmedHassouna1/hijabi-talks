import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mail, Lock, LogIn, AlertCircle, Shield, Users, User as UserIcon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Card } from '../../components/common/Card'
import { BrandLogo } from '../../components/common/BrandLogo'
import type { ApiError } from '../../types/api'

export const LoginView: React.FC = () => {
  const { login } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      await login({
        email,
        password,
        device_name: rememberMe ? 'remembered-browser' : 'session-browser',
      })
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const apiErr = err as ApiError
      setError(apiErr.message || t('states.error'))
    } finally {
      setIsLoading(false)
    }
  }

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail)
    setPassword(demoPass)
    setError(null)
  }

  return (
    <div className="max-w-md w-full mx-auto px-4 py-8">
      <div className="flex justify-center mb-5">
        <BrandLogo variant="center" size="lg" alt={t('app.title')} className="h-24" />
      </div>
      <Card
        title={t('auth.login_title')}
        subtitle={t('auth.login_subtitle')}
        className="shadow-lg border-slate-200"
      >
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">{error}</div>
          </div>
        )}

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

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t('auth.password')}
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-brand-700 hover:text-brand-800 font-medium transition-colors"
              >
                {t('auth.forgot_password_link')}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-brand-700 focus:ring-brand-500 cursor-pointer"
            />
            <label htmlFor="remember" className="text-xs text-slate-600 cursor-pointer select-none">
              {t('auth.remember_me')}
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            leftIcon={<LogIn className="w-4 h-4" />}
            className="w-full py-2.5 mt-2 bg-brand-700 hover:bg-brand-800"
          >
            {isLoading ? t('auth.logging_in') : t('auth.login_button')}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100 text-center text-xs text-slate-600">
          <span>{t('auth.no_account')} </span>
          <Link
            to="/register"
            className="font-bold text-brand-700 hover:text-brand-800 transition-colors"
          >
            {t('auth.register_title')}
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-dashed border-slate-200 bg-slate-50/60 -mx-6 -mb-6 p-6 rounded-b-2xl">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 mb-1">
            <span>{t('auth.demo_accounts_title')}</span>
          </div>
          <p className="text-[11px] text-slate-500 mb-3">
            {t('auth.demo_accounts_hint')}
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => fillDemoAccount('admin@hijabitalks.com', 'Admin@123456')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-300 text-slate-700 transition-all text-xs font-medium cursor-pointer text-start"
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-700 shrink-0" />
                <span>{t('auth.demo_admin')}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">admin@hijabitalks.com</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount('team@hijabitalks.com', 'Team@123456')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-slate-700 transition-all text-xs font-medium cursor-pointer text-start"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{t('auth.demo_team')}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">team@hijabitalks.com</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemoAccount('visitor@hijabitalks.com', 'Visitor@123456')}
              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-300 text-slate-700 transition-all text-xs font-medium cursor-pointer text-start"
            >
              <div className="flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-brand-600 shrink-0" />
                <span>{t('auth.demo_visitor')}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-400">visitor@hijabitalks.com</span>
            </button>
          </div>
        </div>
      </Card>
    </div>
  )
}
