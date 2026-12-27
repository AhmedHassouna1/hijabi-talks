import React, { useState } from 'react'
import {
  Calendar,
  MapPin,
  User,
  ShieldCheck,
  Copy,
  Check,
  CheckCircle2,
  Clock,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../common/Badge'
import { BrandLogo } from '../common/BrandLogo'
import { QRCodeRenderer } from './QRCodeRenderer'
import type { DigitalTicket } from '../../types/tickets'

interface DigitalTicketCardProps {
  ticket: DigitalTicket
}

export const DigitalTicketCard: React.FC<DigitalTicketCardProps> = ({ ticket }) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const [copied, setCopied] = useState(false)

  const copyCode = () => {
    navigator.clipboard.writeText(ticket.ticket_code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const isUsed = ticket.status === 'used'
  const isCancelled = ticket.status === 'cancelled' || ticket.status === 'refunded'
  const isEventEnded = Boolean(
    ticket.is_event_ended ||
    (ticket.event_end_date && new Date(ticket.event_end_date).getTime() < Date.now())
  )
  const isExpiredUnchecked = !isUsed && !isCancelled && isEventEnded

  const qrData = ticket.qr_payload || JSON.stringify({
    code: ticket.ticket_code,
    hash: ticket.security_hash,
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative bg-white rounded-3xl border border-slate-200/90 shadow-md hover:shadow-lg transition-all overflow-hidden flex flex-col"
    >

      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-950 p-5 text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo variant="horizontal-stroke" size="sm" className="h-8 sm:h-9 shrink-0" />
          <div className="min-w-0 border-s border-white/15 ps-3">
            <div className="text-[11px] text-brand-200 font-semibold">{t('checkout.digital_tickets')}</div>
            <div className="font-bold text-sm truncate max-w-[160px] sm:max-w-[200px]">
              {ticket.event_title || 'Hijabi Talks Event'}
            </div>
          </div>
        </div>

        <Badge
          variant={isUsed ? 'info' : isCancelled ? 'error' : isExpiredUnchecked ? 'neutral' : 'success'}
          className="font-bold text-[11px] px-3 py-1"
        >
          {isExpiredUnchecked ? t('checkout.event_ended') : ticket.status_label}
        </Badge>
      </div>

      <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="text-slate-400 text-[11px] font-semibold">{t('booking.select_tier')}</div>
              <div className="font-bold text-slate-800 text-sm mt-0.5">{ticket.tier_name}</div>
            </div>
            <div>
              <div className="text-slate-400 text-[11px] font-semibold">{t('checkout.attendee')}</div>
              <div className="font-bold text-slate-800 text-sm flex items-center gap-1.5 mt-0.5">
                <User className="w-3.5 h-3.5 text-brand-700" />
                <span>{ticket.attendee_name}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
            {ticket.event_start_date && (
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-700 shrink-0" />
                <span>
                  {new Date(ticket.event_start_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            )}
            {ticket.location_name && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="truncate">{ticket.location_name}</span>
              </div>
            )}
          </div>

          <div className="relative py-1">
            <div className="border-t border-dashed border-slate-300" />
            <div className="absolute -start-7 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-50 border border-slate-200" />
            <div className="absolute -end-7 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-50 border border-slate-200" />
          </div>

          <div className="flex flex-col items-center justify-center p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60 relative">
            <div className="relative">
              <QRCodeRenderer value={qrData} size={150} />
              {isUsed && (
                <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center text-white p-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-1" />
                  <span className="font-black text-xs uppercase tracking-wider text-emerald-200">
                    {isRtl ? 'تم الدخول' : 'CHECKED IN'}
                  </span>
                  {ticket.used_at && (
                    <span className="text-[10px] text-slate-300 mt-0.5">
                      {new Date(ticket.used_at).toLocaleTimeString(isRtl ? 'ar-SA' : 'en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              )}
              {isExpiredUnchecked && (
                <div className="absolute inset-0 bg-slate-900/75 backdrop-blur-[2px] rounded-2xl flex flex-col items-center justify-center text-white p-2 text-center">
                  <Clock className="w-8 h-8 text-amber-300 mb-1" />
                  <span className="font-black text-xs uppercase tracking-wider text-amber-200">
                    {t('checkout.event_ended')}
                  </span>
                </div>
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-medium text-center mt-2.5 max-w-[240px]">
              {isExpiredUnchecked ? t('checkout.event_ended_notice') : t('checkout.gate_entry_notice')}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div>
            <div className="text-[10px] text-slate-400 font-semibold">{t('checkout.ticket_code')}</div>
            <div className="font-mono font-black text-sm text-brand-800 tracking-wider flex items-center gap-2">
              <span>{ticket.ticket_code}</span>
              <button
                onClick={copyCode}
                className="text-slate-400 hover:text-slate-700 transition-colors p-1"
                title={isRtl ? 'نسخ رمز التذكرة' : 'Copy Ticket Code'}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-mono text-[10px] text-slate-400 truncate max-w-[130px]">
              {ticket.security_hash ? `${ticket.security_hash.substring(0, 16)}...` : 'VERIFIED'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
