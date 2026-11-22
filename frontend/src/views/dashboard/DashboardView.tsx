import React, { useState } from 'react'
import {
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  Clock,
  LogOut,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { Card } from '../../components/common/Card'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { authService } from '../../api/auth'
import type { AdminStatsData, TeamPreviewData } from '../../types/auth'
import type { ApiError } from '../../types/api'

export const DashboardView: React.FC = () => {
  const { user, logout, logoutAll, isLoading } = useAuth()
  const { t, language } = useLanguage()

  const [testingAdmin, setTestingAdmin] = useState(false)
  const [testingTeam, setTestingTeam] = useState(false)
  const [testResult, setTestResult] = useState<{
    type: 'admin' | 'team'
    success: boolean
    message: string
    data?: AdminStatsData | TeamPreviewData
  } | null>(null)

  const handleTestAdminApi = async () => {
    setTestingAdmin(true)
    setTestResult(null)
    try {
      const response = await authService.getAdminStats()
      setTestResult({
        type: 'admin',
        success: true,
        message: t('auth.admin_api_success'),
        data: response.data,
      })
    } catch (err: unknown) {
      const apiErr = err as ApiError
      setTestResult({
        type: 'admin',
        success: false,
        message: apiErr.status === 403 ? t('auth.admin_api_forbidden') : apiErr.message,
      })
    } finally {
      setTestingAdmin(false)
    }
  }

  const handleTestTeamApi = async () => {
    setTestingTeam(true)
    setTestResult(null)
    try {
      const response = await authService.getTeamPreview()
      setTestResult({
        type: 'team',
        success: true,
        message: t('auth.team_api_success'),
        data: response.data,
      })
    } catch (err: unknown) {
      const apiErr = err as ApiError
      setTestResult({
        type: 'team',
        success: false,
        message: apiErr.status === 403 ? t('auth.team_api_forbidden') : apiErr.message,
      })
    } finally {
      setTestingTeam(false)
    }
  }

  if (!user) return null

  const roleBadgeVariant =
    user.role === 'admin' ? 'error' : user.role === 'team_member' ? 'warning' : 'info'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-rose-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{user.role_label[language]}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            مرحباً بك، {user.name}
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm">
            أنت مسجل حالياً ومخول بصلاحيات دور: <strong className="text-rose-300">{user.role_label[language]}</strong>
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
            className="bg-rose-800 hover:bg-rose-900 text-white"
          >
            {t('auth.logout_all')}
          </Button>
        </div>
      </div>

      {/* Profile Details & Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card title={t('auth.profile_summary')} subtitle="Account Information">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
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

        {/* Role & Status Card */}
        <Card title={t('auth.role')} subtitle="RBAC Level">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-rose-700" />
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

        {/* Active Modules by Role */}
        <Card title="الوحدات المتاحة لك (Active Modules)" subtitle="Based on RBAC">
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">تصفح الفعاليات والتذاكر</span>
              <Badge variant="success">متاح</Badge>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">إدارة مهام وتنسيق الفعاليات</span>
              <Badge variant={user.role === 'visitor' ? 'neutral' : 'success'}>
                {user.role === 'visitor' ? 'غير مصرح' : 'متاح'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl border border-slate-100 text-xs">
              <span className="font-medium text-slate-700">لوحة الإدارة الشاملة (Admin Controls)</span>
              <Badge variant={user.role === 'admin' ? 'success' : 'neutral'}>
                {user.role === 'admin' ? 'متاح بالكامل' : 'غير مصرح'}
              </Badge>
            </div>
          </div>
        </Card>
      </div>

      {/* Interactive RBAC Verification Panel */}
      <Card
        title={t('auth.rbac_test_title')}
        subtitle={t('auth.rbac_test_desc')}
        className="border-slate-300"
      >
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={handleTestAdminApi}
              isLoading={testingAdmin}
              leftIcon={<ShieldCheck className="w-4 h-4" />}
              className="bg-rose-700 hover:bg-rose-800"
            >
              {t('auth.test_admin_api')}
            </Button>

            <Button
              variant="secondary"
              onClick={handleTestTeamApi}
              isLoading={testingTeam}
              leftIcon={<Layers className="w-4 h-4" />}
              className="bg-amber-600 hover:bg-amber-700"
            >
              {t('auth.test_team_api')}
            </Button>
          </div>

          {/* Result Alert */}
          {testResult && (
            <div
              className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-3 transition-all ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                {testResult.success ? (
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                )}
                <span>{testResult.message}</span>
              </div>

              {testResult.data && (
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto text-left dir-ltr">
                  {JSON.stringify(testResult.data, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  )
}
