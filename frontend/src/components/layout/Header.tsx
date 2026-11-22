import React from 'react'
import { Globe, Sparkles } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../common/Badge'

export interface HeaderProps {
  isOperational?: boolean
}

export const Header: React.FC<HeaderProps> = ({ isOperational = true }) => {
  const { language, setLanguage, t } = useLanguage()

  const toggleLanguage = () => {
    setLanguage(language === 'ar' ? 'en' : 'ar')
  }

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-700 to-rose-900 flex items-center justify-center text-white shadow-sm shadow-rose-200">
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
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* System status pill */}
          <Badge
            variant={isOperational ? 'success' : 'error'}
            dot
            className="text-xs"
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
