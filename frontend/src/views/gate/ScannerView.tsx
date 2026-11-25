import React, { useState, useEffect, useRef, useCallback } from 'react'
import {
  Camera,
  CameraOff,
  Keyboard,
  Volume2,
  VolumeX,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Search,
  User,
  Ticket,
  QrCode,
  History,
  Clock,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import { Html5Qrcode } from 'html5-qrcode'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { checkInApi } from '../../api/checkin'
import { eventsService } from '../../api/events'
import type { CheckInLog, CheckInStats, CheckInVerifyResult } from '../../types/checkin'
import type { Event } from '../../types/events'

export const ScannerView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  // Scanner UI States
  const [mode, setMode] = useState<'camera' | 'manual'>('camera')
  const [ticketInput, setTicketInput] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(true)

  // Events & Filter State
  const [events, setEvents] = useState<Event[]>([])
  const [selectedEventId, setSelectedEventId] = useState<number | undefined>(undefined)

  // Feedback & Results State
  const [verifyResult, setVerifyResult] = useState<CheckInVerifyResult | null>(null)
  const [stats, setStats] = useState<CheckInStats | null>(null)
  const [history, setHistory] = useState<CheckInLog[]>([])
  const [isLoadingHistory, setIsLoadingHistory] = useState(false)

  // Camera State & Refs
  const [cameraActive, setCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const qrScannerRef = useRef<Html5Qrcode | null>(null)
  const isScanningBlockedRef = useRef(false)

  // Audio Synthesizer (Web Audio API)
  const playSound = useCallback((type: 'success' | 'duplicate' | 'error') => {
    if (!audioEnabled) return
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new AudioCtx()

      if (type === 'success') {
        // High upbeat dual chime
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.setValueAtTime(587.33, ctx.currentTime) // D5
        osc.frequency.setValueAtTime(880, ctx.currentTime + 0.12) // A5
        gain.gain.setValueAtTime(0.25, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35)
        osc.start()
        osc.stop(ctx.currentTime + 0.36)
      } else if (type === 'duplicate') {
        // Warning descending alarm
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(340, ctx.currentTime)
        osc.frequency.setValueAtTime(220, ctx.currentTime + 0.15)
        gain.gain.setValueAtTime(0.35, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45)
        osc.start()
        osc.stop(ctx.currentTime + 0.46)
      } else {
        // Low error buzz
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(160, ctx.currentTime)
        gain.gain.setValueAtTime(0.3, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25)
        osc.start()
        osc.stop(ctx.currentTime + 0.26)
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }, [audioEnabled])

  // Load active events for selector
  useEffect(() => {
    eventsService.getPublicEvents({ per_page: 50 }, language)
      .then((res) => {
        if (res && res.events) {
          setEvents(res.events)
        }
      })
      .catch((err) => console.error('Failed to load events:', err))
  }, [language])

  // Load history & stats
  const refreshStatsAndHistory = useCallback(async () => {
    setIsLoadingHistory(true)
    try {
      const historyData = await checkInApi.getGatekeeperHistory(20)
      setHistory(historyData)

      if (selectedEventId) {
        const statsData = await checkInApi.getEventStats(selectedEventId)
        setStats(statsData)
      } else {
        setStats(null)
      }
    } catch (err) {
      console.error('Failed to fetch gate history/stats:', err)
    } finally {
      setIsLoadingHistory(false)
    }
  }, [selectedEventId])

  useEffect(() => {
    refreshStatsAndHistory()
  }, [refreshStatsAndHistory])

  // Process ticket verification
  const processCheckIn = useCallback(async (rawPayload: string) => {
    if (isVerifying || isScanningBlockedRef.current) return
    isScanningBlockedRef.current = true
    setIsVerifying(true)

    let ticketCode = rawPayload.trim()
    let securityHash: string | undefined = undefined

    // Attempt to decode JSON QR payload: {"code":"...", "hash":"..."}
    try {
      if (ticketCode.startsWith('{') && ticketCode.endsWith('}')) {
        const parsed = JSON.parse(ticketCode)
        if (parsed.code) {
          ticketCode = parsed.code
          securityHash = parsed.hash
        }
      } else if (ticketCode.includes('code=')) {
        // URL query parameter format
        const url = new URL(ticketCode, window.location.origin)
        const codeParam = url.searchParams.get('code')
        if (codeParam) {
          ticketCode = codeParam
          securityHash = url.searchParams.get('hash') || undefined
        }
      }
    } catch {
      // Treat as plain ticket code
    }

    try {
      const res = await checkInApi.verify({
        ticket_code: ticketCode,
        security_hash: securityHash,
        event_id: selectedEventId,
      })

      setVerifyResult(res)

      if (res.status === 'success') {
        playSound('success')
      } else if (res.status === 'duplicate') {
        playSound('duplicate')
      } else {
        playSound('error')
      }

      await refreshStatsAndHistory()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error validating ticket'
      setVerifyResult({
        success: false,
        status: 'error',
        message: msg,
      })
      playSound('error')
    } finally {
      setIsVerifying(false)
      // Throttle scanning re-trigger for 2.5 seconds to avoid multi-reads
      setTimeout(() => {
        isScanningBlockedRef.current = false
      }, 2500)
    }
  }, [isVerifying, selectedEventId, playSound, refreshStatsAndHistory])

  // Camera Management
  const stopCamera = useCallback(async () => {
    if (qrScannerRef.current && qrScannerRef.current.isScanning) {
      try {
        await qrScannerRef.current.stop()
        await qrScannerRef.current.clear()
      } catch (err) {
        console.error('Error stopping QR scanner:', err)
      }
    }
    setCameraActive(false)
  }, [])

  const startCamera = useCallback(async () => {
    setCameraError(null)
    const elementId = 'html5-qr-reader'
    const qrRegion = document.getElementById(elementId)
    if (!qrRegion) return

    try {
      if (qrScannerRef.current && qrScannerRef.current.isScanning) {
        await stopCamera()
      }

      const html5QrCode = new Html5Qrcode(elementId)
      qrScannerRef.current = html5QrCode

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      }

      await html5QrCode.start(
        { facingMode: 'environment' },
        config,
        (decodedText) => {
          if (!isScanningBlockedRef.current) {
            processCheckIn(decodedText)
          }
        },
        () => {
          // ignore frame scan misses
        }
      )

      setCameraActive(true)
    } catch (err: unknown) {
      console.error('Camera startup error:', err)
      const errMessage = err instanceof Error ? err.message : t('scanner.camera_permission')
      setCameraError(errMessage)
      setCameraActive(false)
    }
  }, [stopCamera, processCheckIn, t])

  // Cleanup camera when leaving or switching mode
  useEffect(() => {
    if (mode === 'camera') {
      startCamera()
    } else {
      stopCamera()
    }

    return () => {
      if (qrScannerRef.current && qrScannerRef.current.isScanning) {
        qrScannerRef.current.stop().catch(() => {})
      }
    }
  }, [mode, startCamera, stopCamera])

  // Handle manual code submission
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticketInput.trim()) return
    processCheckIn(ticketInput.trim())
    setTicketInput('')
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {t('scanner.title')}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('scanner.subtitle')}
              </p>
            </div>
          </div>
        </div>

        {/* Global Controls: Audio & Event Filter */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Event Filter Select */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <select
              value={selectedEventId || ''}
              onChange={(e) => setSelectedEventId(e.target.value ? Number(e.target.value) : undefined)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
            >
              <option value="">{t('scanner.all_events')}</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {isRtl ? ev.title_ar : ev.title_en}
                </option>
              ))}
            </select>
          </div>

          {/* Audio Feedback Toggle Button */}
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`p-2.5 rounded-2xl border transition-all flex items-center gap-1.5 text-xs font-semibold ${
              audioEnabled
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            }`}
            title={t('scanner.audio_feedback')}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Mode Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => setMode('camera')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                mode === 'camera'
                  ? 'bg-white text-rose-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{t('scanner.camera_mode')}</span>
            </button>
            <button
              onClick={() => setMode('manual')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                mode === 'manual'
                  ? 'bg-white text-rose-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>{t('scanner.manual_mode')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Event Attendance KPIs (if event is selected) */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-400">{t('scanner.kpis.issued')}</div>
            <div className="text-xl font-bold text-slate-800 mt-1">{stats.total_issued}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-600">{t('scanner.kpis.attended')}</div>
            <div className="text-xl font-bold text-emerald-700 mt-1">{stats.total_attended}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-amber-600">{t('scanner.kpis.remaining')}</div>
            <div className="text-xl font-bold text-amber-700 mt-1">{stats.remaining_to_arrive}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-rose-600">{t('scanner.kpis.rate')}</div>
            <div className="text-xl font-bold text-rose-800 mt-1">{stats.attendance_rate}%</div>
          </div>
        </div>
      )}

      {/* Main Scanner Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scanner Viewport / Input Column */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
            {mode === 'camera' ? (
              <div className="space-y-4">
                {/* HTML5 Camera Stream Viewfinder */}
                <div className="relative rounded-2xl overflow-hidden bg-slate-900 border-2 border-dashed border-rose-900/30 flex flex-col items-center justify-center min-h-[320px]">
                  <div id="html5-qr-reader" className="w-full max-w-[360px]" />

                  {/* Camera overlay watermark */}
                  <div className="absolute top-3 start-3 z-10">
                    <Badge variant={cameraActive ? 'success' : 'warning'} className="text-[10px]">
                      {cameraActive ? (
                        <span className="flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                          {t('scanner.camera_hint')}
                        </span>
                      ) : (
                        t('scanner.camera_permission')
                      )}
                    </Badge>
                  </div>

                  {cameraError && (
                    <div className="p-4 text-center z-10 max-w-sm">
                      <CameraOff className="w-8 h-8 text-rose-400 mx-auto mb-2" />
                      <p className="text-xs text-rose-200 font-medium">{cameraError}</p>
                      <Button
                        variant="secondary"
                        className="mt-3 text-xs"
                        onClick={startCamera}
                      >
                        {t('scanner.start_camera')}
                      </Button>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                  <span>{t('scanner.camera_hint')}</span>
                  {cameraActive ? (
                    <button
                      onClick={stopCamera}
                      className="text-rose-700 hover:text-rose-800 font-semibold"
                    >
                      {t('scanner.stop_camera')}
                    </button>
                  ) : (
                    <button
                      onClick={startCamera}
                      className="text-rose-700 hover:text-rose-800 font-semibold"
                    >
                      {t('scanner.start_camera')}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Manual Input Mode */
              <form onSubmit={handleManualSubmit} className="space-y-4 py-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">
                    {t('scanner.ticket_code_placeholder')}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={ticketInput}
                      onChange={(e) => setTicketInput(e.target.value)}
                      placeholder="TKT-HT-2026-..."
                      className="w-full font-mono font-bold text-sm bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-800/30 uppercase tracking-wider"
                      autoFocus
                    />
                    <div className="absolute end-3 top-1/2 -translate-y-1/2">
                      <Search className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-full justify-center text-sm py-3 font-bold"
                  disabled={isVerifying || !ticketInput.trim()}
                >
                  {isVerifying ? t('scanner.checking') : t('scanner.verify_button')}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Live Scan Result Feedback Box */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm min-h-[320px] flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {isRtl ? 'نتيجة الفحص المباشر' : 'Live Scan Result'}
                </span>
                {isVerifying && (
                  <Badge variant="info" className="text-[10px] animate-pulse">
                    {t('scanner.checking')}
                  </Badge>
                )}
              </div>

              {verifyResult ? (
                /* Dynamic Verification Result Banner */
                <div
                  className={`rounded-2xl p-5 border transition-all ${
                    verifyResult.status === 'success'
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : verifyResult.status === 'duplicate'
                      ? 'bg-amber-50/90 border-amber-300 text-amber-950'
                      : 'bg-rose-50/80 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      {verifyResult.status === 'success' ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                      ) : verifyResult.status === 'duplicate' ? (
                        <AlertTriangle className="w-6 h-6 text-amber-600" />
                      ) : (
                        <XCircle className="w-6 h-6 text-rose-600" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="font-bold text-base leading-snug">
                        {verifyResult.message}
                      </div>

                      {/* Attendee Details when available */}
                      {verifyResult.ticket && (
                        <div className="bg-white/80 backdrop-blur-sm rounded-xl p-3 border border-black/5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">{t('checkout.attendee')}:</span>
                            <span className="font-bold text-slate-900">
                              {verifyResult.ticket.attendee_name}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">{t('booking.select_tier')}:</span>
                            <span className="font-semibold text-rose-900">
                              {verifyResult.ticket.tier_name}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">{t('checkout.ticket_code')}:</span>
                            <span className="font-mono font-bold text-slate-800">
                              {verifyResult.ticket.ticket_code}
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Duplicate Scan Warning Details */}
                      {verifyResult.status === 'duplicate' && (
                        <div className="text-[11px] bg-amber-100/90 rounded-lg p-2.5 text-amber-900 space-y-1 font-medium">
                          {verifyResult.first_used_at && (
                            <div>
                              <span>{t('scanner.status.first_scan_at')}: </span>
                              <span className="font-mono font-bold">
                                {new Date(verifyResult.first_used_at).toLocaleTimeString(
                                  isRtl ? 'ar-SA' : 'en-US',
                                  { hour: '2-digit', minute: '2-digit', second: '2-digit' }
                                )}
                              </span>
                            </div>
                          )}
                          {verifyResult.checked_in_by && (
                            <div>
                              <span>{t('scanner.status.gatekeeper')}: </span>
                              <span className="font-bold">{verifyResult.checked_in_by}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty / Awaiting Scan State */
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto text-slate-300">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div className="text-xs font-medium">
                    {mode === 'camera'
                      ? t('scanner.camera_hint')
                      : t('scanner.ticket_code_placeholder')}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {isRtl ? 'نظام التحقق المقفل والمشفر' : 'Encrypted Gate Guard'}
              </span>
              <button
                onClick={() => setVerifyResult(null)}
                className="hover:text-slate-600 transition-colors font-medium"
              >
                {t('states.cancel')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Gatekeeper Recent Scans Stream */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-rose-800" />
            <h2 className="font-bold text-sm text-slate-900">
              {t('scanner.history_title')}
            </h2>
          </div>
          <button
            onClick={refreshStatsAndHistory}
            disabled={isLoadingHistory}
            className="text-xs text-rose-800 hover:text-rose-900 font-semibold flex items-center gap-1 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
            <span>{isRtl ? 'تحديث' : 'Refresh'}</span>
          </button>
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-semibold">
                  <th className="pb-3 text-start">{t('checkout.ticket_code')}</th>
                  <th className="pb-3 text-start">{t('checkout.attendee')}</th>
                  <th className="pb-3 text-start">{t('booking.select_tier')}</th>
                  <th className="pb-3 text-start">{isRtl ? 'الحالة' : 'Status'}</th>
                  <th className="pb-3 text-start">{isRtl ? 'وقت الفحص' : 'Scan Time'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {history.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 font-mono font-bold text-slate-800 flex items-center gap-1.5">
                      <Ticket className="w-3.5 h-3.5 text-rose-700" />
                      <span>{log.ticket_code}</span>
                    </td>
                    <td className="py-3 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{log.attendee_name || '-'}</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-600 font-medium">
                      {isRtl ? log.tier_name_ar : log.tier_name_en}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          log.status === 'success'
                            ? 'success'
                            : log.status === 'duplicate_attempt'
                            ? 'warning'
                            : 'error'
                        }
                        className="text-[10px]"
                      >
                        {log.status === 'success'
                          ? t('scanner.status.success')
                          : log.status === 'duplicate_attempt'
                          ? t('scanner.status.duplicate')
                          : t('scanner.status.invalid')}
                      </Badge>
                    </td>
                    <td className="py-3 font-mono text-slate-400">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(log.scanned_at).toLocaleTimeString(isRtl ? 'ar-SA' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs">
            {t('scanner.history_empty')}
          </div>
        )}
      </div>
    </div>
  )
}
