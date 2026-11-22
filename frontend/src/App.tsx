import React, { useEffect, useState, useCallback } from 'react'
import {
  Server,
  Database,
  Cpu,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Code2,
  Layers,
  Palette,
  Clock,
  Zap,
} from 'lucide-react'
import { LanguageProvider, useLanguage } from './context/LanguageContext'
import { Header } from './components/layout/Header'
import { Card } from './components/common/Card'
import { Button } from './components/common/Button'
import { Badge } from './components/common/Badge'
import { foundationService } from './api/client'
import type { SystemHealthData, ApiResponse, ApiError } from './types/api'

const DashboardContent: React.FC = () => {
  const { t, language } = useLanguage()

  const [healthData, setHealthData] = useState<SystemHealthData | null>(null)
  const [rawResponse, setRawResponse] = useState<ApiResponse<SystemHealthData> | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [latency, setLatency] = useState<number | null>(null)
  const [lastChecked, setLastChecked] = useState<string | null>(null)
  const [showRawJson, setShowRawJson] = useState<boolean>(false)

  const fetchHealth = useCallback(async () => {
    setLoading(true)
    setError(null)
    const startTime = performance.now()

    try {
      const response = await foundationService.checkHealth()
      const endTime = performance.now()
      setLatency(Math.round(endTime - startTime))
      setRawResponse(response)
      setHealthData(response.data)
      setLastChecked(new Date().toLocaleTimeString(language === 'ar' ? 'ar-EG' : 'en-US'))
    } catch (err: unknown) {
      const apiErr = err as ApiError
      setError(
        apiErr.message ||
        (language === 'ar'
          ? 'تعذر الاتصال بالخادم. تأكد من تشغيل السيرفر (php artisan serve).'
          : 'Unable to connect to backend server. Ensure server is running.')
      )
    } finally {
      setLoading(false)
    }
  }, [language])

  useEffect(() => {
    fetchHealth()
  }, [fetchHealth])

  const isDbConnected = healthData?.services.database.status === 'connected'
  const isHealthy = !error && isDbConnected

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      <Header isOperational={isHealthy} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-rose-950 via-rose-900 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-medium">
              <Zap className="w-3.5 h-3.5" />
              <span>{t('app.phase_badge')}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {t('app.title')}
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {t('health.description')}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                onClick={fetchHealth}
                isLoading={loading}
                leftIcon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />}
                className="bg-rose-600 hover:bg-rose-700 text-white shadow-lg shadow-rose-950/40"
              >
                {t('health.button_check')}
              </Button>
              {lastChecked && (
                <div className="flex items-center gap-1.5 text-xs text-rose-200/80 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{t('health.last_checked')}: {lastChecked}</span>
                  {latency !== null && (
                    <span className="font-mono text-emerald-400 font-semibold ms-2">
                      ({latency} ms)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
          {/* Subtle background decorative element */}
          <div className="absolute -bottom-16 end-0 w-80 h-80 bg-rose-600/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Error Alert State */}
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 sm:p-5 flex items-start gap-4 text-red-900">
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm">{t('states.error')}</h4>
              <p className="text-xs text-red-700 leading-relaxed">{error}</p>
              <div className="pt-2">
                <Button size="sm" variant="danger" onClick={fetchHealth}>
                  {t('health.button_check')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Integration Status Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Backend Status Card */}
          <Card
            title={t('health.backend_status')}
            subtitle="Laravel 12 REST API"
            headerAction={
              <Badge variant={error ? 'error' : 'success'} dot>
                {error ? t('health.disconnected') : t('health.connected')}
              </Badge>
            }
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0">
                <Server className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-slate-500">{t('health.laravel_version')}</div>
                <div className="text-sm font-bold text-slate-800 font-mono">
                  {loading ? '...' : healthData?.runtime.laravel_version || 'N/A'}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  PHP: {loading ? '...' : healthData?.runtime.php_version || 'N/A'}
                </div>
              </div>
            </div>
          </Card>

          {/* Database Status Card */}
          <Card
            title={t('health.database_status')}
            subtitle={healthData?.services.database.connection?.toUpperCase() || 'DB'}
            headerAction={
              <Badge variant={isDbConnected ? 'success' : 'error'} dot>
                {isDbConnected ? t('health.connected') : t('health.disconnected')}
              </Badge>
            }
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Database className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-slate-500">{t('health.database_status')}</div>
                <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  {isDbConnected ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{t('health.connected')}</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-rose-600" />
                      <span>{t('health.disconnected')}</span>
                    </>
                  )}
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  Driver: {healthData?.services.database.connection || 'sqlite'}
                </div>
              </div>
            </div>
          </Card>

          {/* Environment & Architecture Card */}
          <Card
            title={t('health.environment')}
            subtitle="API Architecture V1"
            headerAction={
              <Badge variant="info">
                {healthData?.app.api_version || 'v1'}
              </Badge>
            }
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                <Cpu className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-xs text-slate-500">{t('health.environment')}</div>
                <div className="text-sm font-bold text-slate-800 capitalize">
                  {loading ? '...' : healthData?.app.env || 'local'}
                </div>
                <div className="text-[11px] text-slate-400">
                  Locale: {healthData?.app.locale} | TZ: {healthData?.app.timezone}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Raw Response JSON Viewer */}
        <Card
          title={t('health.raw_payload')}
          subtitle="/api/v1/health"
          headerAction={
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowRawJson(!showRawJson)}
              leftIcon={<Code2 className="w-3.5 h-3.5 text-slate-600" />}
            >
              {showRawJson ? 'إخفاء / Hide' : 'عرض / View JSON'}
            </Button>
          }
        >
          {showRawJson ? (
            <pre className="p-4 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed dir-ltr text-left">
              {JSON.stringify(rawResponse, null, 2)}
            </pre>
          ) : (
            <div className="text-xs text-slate-500 py-1 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ar'
                  ? 'تم استلام الاستجابة المعيارية (ApiResponse Trait) بنجاح متضمنة success, status, data, errors, timestamp.'
                  : 'Standardized ApiResponse received successfully with success, status, data, errors, timestamp.'}
              </span>
            </div>
          )}
        </Card>

        {/* Design System & Foundation Showcase */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
            <Palette className="w-5 h-5 text-rose-700" />
            <h2>{t('showcase.title')}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Component Buttons Showcase */}
            <Card title="مكتبة الأزرار والحالات (Buttons & States)">
              <div className="flex flex-wrap gap-3 items-center">
                <Button variant="primary">{t('showcase.button_primary')}</Button>
                <Button variant="secondary">{t('showcase.button_secondary')}</Button>
                <Button variant="outline">{t('showcase.button_outline')}</Button>
                <Button variant="primary" isLoading>
                  {t('showcase.button_loading')}
                </Button>
              </div>
            </Card>

            {/* Color Palette Tokens */}
            <Card title="باليت الألوان المعتمدة (Color Tokens)">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-rose-700 text-white text-xs font-semibold shadow-xs">
                  Rose 700
                  <span className="block text-[10px] opacity-80 mt-0.5">Primary</span>
                </div>
                <div className="p-3 rounded-xl bg-amber-600 text-white text-xs font-semibold shadow-xs">
                  Amber 600
                  <span className="block text-[10px] opacity-80 mt-0.5">Secondary</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-800 text-white text-xs font-semibold shadow-xs">
                  Slate 800
                  <span className="block text-[10px] opacity-80 mt-0.5">Neutral</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-rose-700" />
            <span>{t('footer.rights')}</span>
          </div>
          <div>{t('footer.built_with')}</div>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <DashboardContent />
    </LanguageProvider>
  )
}
