import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Globe, Sparkles, User as UserIcon, LogIn, LayoutDashboard } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import { Badge } from '../common/Badge'

export interface HeaderProps {
  isOperational?: boolean
}

export const Header: React.FC<HeaderProps> = ({ isOperational = true }) => {
  const { language, setLanguage, t } = useLanguage()
  const { user, isAuthenticated } = useAuth()
  const location = useLocation()

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  const isActive = (path: string) => location.pathname === path

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand identity */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-700 to-rose-900 flex items-center justify-center text-white shadow-sm shadow-rose-200 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-rose-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg text-slate-900 tracking-tight">
                {t('app.title')}
              </span>
              <Badge variant="neutral" className="text-[10px] hidden sm:inline-flex">
                {t('app.phase_badge')}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 hidden md:block">
              {t('app.subtitle')}
            </p>
          </div>
        </Link>

        {/* Center Navigation Links */}
        <nav className="hidden sm:flex items-center gap-1">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              isActive('/')
                ? 'bg-rose-50 text-rose-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            {t('nav.home')}
          </Link>

          <Link
            to="/dashboard"
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              isActive('/dashboard')
                ? 'bg-rose-50 text-rose-700'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>{t('nav.dashboard')}</span>
          </Link>
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-2.5">
          {/* User Status / Login Button */}
          {isAuthenticated && user ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200/60 text-rose-900 text-xs font-semibold hover:bg-rose-100/70 transition-colors"
            >
              <UserIcon className="w-3.5 h-3.5 text-rose-700" />
              <span className="max-w-[120px] truncate">{user.name}</span>
              <Badge
                variant={user.role === 'admin' ? 'error' : user.role === 'team_member' ? 'warning' : 'info'}
                className="text-[10px] py-0 px-1.5"
              >
                {user.role_label[language]}
              </Badge>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t('nav.login')}</span>
            </Link>
          )}

          {/* System status pill */}
          <Badge
            variant={isOperational ? 'success' : 'error'}
            dot
            className="text-xs hidden lg:inline-flex"
          >
            {isOperational ? t('app.status_operational') : t('app.status_degraded')}
          </Badge>

          {/* Language Toggle Button */}
          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            title="Toggle Language / تغيير اللغة"
          >
            <Globe className="w-3.5 h-3.5 text-rose-700" />
            <span>{language === 'ar' ? 'English' : 'العربية'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
