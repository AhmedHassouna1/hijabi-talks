import React from 'react'
import {
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  Clock,
  LogOut,
  Activity,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'

export const DashboardView: React.FC = () => {
  const { user, logout, logoutAll, isLoading } = useAuth()
  const { t, language } = useLanguage()

  if (!user) return null

  const roleBadgeVariant =
    user.role === 'admin' ? 'error' : user.role === 'team_member' ? 'warning' : 'info'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

      <div className="bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{user.role_label[language]}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {language === 'ar' ? `مرحباً بك، ${user.name}` : `Welcome back, ${user.name}`}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm">
            {language === 'ar' ? 'أنت مسجل حالياً ومخول بصلاحيات دور: ' : 'Signed in with role: '}
            <strong className="text-brand-300">{user.role_label[language]}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            isLoading={isLoading}
            leftIcon={<LogOut className="w-3.5 h-3.5 text-slate-600" />}
            className="bg-white/10 hover:bg-white/20 text-white border-white/20"
          >
            {t('auth.logout_current')}
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={logoutAll}
            isLoading={isLoading}
            className="bg-brand-800 hover:bg-brand-900 text-white"
          >
            {t('auth.logout_all')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title={t('auth.profile_summary')} subtitle="Account Information">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center shrink-0">
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-400">{t('auth.name')}</div>
                <div className="text-sm font-bold text-slate-800">{user.name}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-400">{t('auth.email')}</div>
                <div className="text-sm font-semibold text-slate-800 truncate font-mono">
                  {user.email}
                </div>
              </div>
            </div>

            {user.phone && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t('auth.phone')}</div>
                  <div className="text-sm font-semibold text-slate-800 font-mono">
                    {user.phone}
                  </div>
                </div>
              </div>
            )}
          </div>
        </Card>

        <Card title={t('auth.role')}>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand-700" />
                <span className="text-xs font-semibold text-slate-700">{t('auth.role')}</span>
              </div>
              <Badge variant={roleBadgeVariant} dot>
                {user.role_label[language]}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-slate-700">{t('auth.status')}</span>
              </div>
              <Badge variant={user.status === 'active' ? 'success' : 'error'} dot>
                {user.status === 'active' ? t('auth.active') : t('auth.suspended')}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>{t('auth.last_login')}</span>
              </div>
              <span className="font-mono text-[11px]">
                {user.last_login_at
                  ? new Date(user.last_login_at).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')
                  : 'N/A'}
              </span>
            </div>
          </div>
        </Card>

        <Card title={language === 'ar' ? 'الصلاحيات المتاحة' : 'Available Access'}>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">
                {language === 'ar' ? 'تصفح الفعاليات والتذاكر' : 'Browse Events & Tickets'}
              </span>
              <Badge variant="success">{language === 'ar' ? 'متاح' : 'Available'}</Badge>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">
                {language === 'ar' ? 'إدارة مهام وتنسيق الفعاليات' : 'Tasks & Event Coordination'}
              </span>
              <Badge variant={user.role === 'visitor' ? 'neutral' : 'success'}>
                {user.role === 'visitor'
                  ? (language === 'ar' ? 'غير مصرح' : 'Restricted')
                  : (language === 'ar' ? 'متاح' : 'Available')}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">
                {language === 'ar' ? 'لوحة الإدارة الشاملة (Admin Controls)' : 'Full Admin Controls'}
              </span>
              <Badge variant={user.role === 'admin' ? 'success' : 'neutral'}>
                {user.role === 'admin'
                  ? (language === 'ar' ? 'متاح بالكامل' : 'Full Access')
                  : (language === 'ar' ? 'غير مصرح' : 'Restricted')}
              </Badge>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
