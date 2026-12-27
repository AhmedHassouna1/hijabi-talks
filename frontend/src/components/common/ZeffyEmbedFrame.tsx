import React, { useState } from 'react'
import { ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Skeleton } from './Skeleton'

interface ZeffyEmbedFrameProps {
  formUrl?: string | null
  title: string
  minHeight?: number
}

export const ZeffyEmbedFrame: React.FC<ZeffyEmbedFrameProps> = ({
  formUrl,
  title,
  minHeight = 680,
}) => {
  const { t } = useLanguage()
  const [iframeLoaded, setIframeLoaded] = useState(false)

  if (!formUrl || !formUrl.trim()) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 text-start">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-amber-900">
              {t('zeffy.not_configured_title')}
            </p>
            <p className="text-sm text-amber-800/90 leading-relaxed">
              {t('zeffy.not_configured_desc')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 px-4 py-2.5 text-xs text-emerald-900">
        <div className="flex items-center gap-2 font-medium">
          <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{t('zeffy.zero_fee_badge')}</span>
        </div>
        <a
          href={formUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900 underline-offset-2 hover:underline"
        >
          <span>{t('zeffy.open_in_new_tab')}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="relative w-full overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {!iframeLoaded && (
          <div className="p-6 space-y-4">
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        )}
        <iframe
          title={title}
          src={formUrl}
          onLoad={() => setIframeLoaded(true)}
          style={{ minHeight: `${minHeight}px` }}
          className={`w-full border-0 transition-opacity duration-300 ${
            iframeLoaded ? 'opacity-100' : 'opacity-0 h-0 min-h-0'
          }`}
          allow="payment"
          loading="lazy"
        />
      </div>
    </div>
  )
}
