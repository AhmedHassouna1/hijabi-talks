import React from 'react'
import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../common/Button'
import type { UserRole } from '../../types/auth'

interface RoleGuardProps {
  allowedRoles: UserRole | UserRole[]
  children: React.ReactNode
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, children }) => {
  const { hasRole } = useAuth()
  const { t } = useLanguage()

  if (!hasRole(allowedRoles)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">
          {t('auth.access_denied_title')}
        </h2>
        <p className="text-sm text-slate-500 max-w-md mb-6 leading-relaxed">
          {t('auth.access_denied_desc')}
        </p>
        <Link to="/dashboard">
          <Button variant="outline">{t('auth.back_to_dashboard')}</Button>
        </Link>
      </div>
    )
  }

  return <>{children}</>
}
