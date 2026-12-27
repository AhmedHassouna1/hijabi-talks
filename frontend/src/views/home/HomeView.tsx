import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Skeleton } from '../../components/common/Skeleton'
import { BrandLogo } from '../../components/common/BrandLogo'
import { cmsService } from '../../api/cms'
import type { HomeCmsData } from '../../types/cms'
import { HeroSection } from './components/HeroSection'
import { ImpactStatsSection } from './components/ImpactStatsSection'

export const HomeView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [cmsData, setCmsData] = useState<HomeCmsData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await cmsService.getHomeCms(language)
      setCmsData(data)
    } catch (err: any) {
      setError(err.message || t('cms.home.load_error_desc'))
    } finally {
      setLoading(false)
    }
  }, [language, t])

  useEffect(() => {
    loadData()
  }, [loadData])

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  if (loading) {
    return (
      <div className="space-y-12 pb-16">
        <Skeleton className="h-[540px] sm:h-[600px] w-full rounded-[2rem] sm:rounded-[2.5rem]" />
        <div className="rounded-[2rem] bg-white border border-slate-100 p-8 sm:p-12 space-y-8">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <Skeleton className="h-10 w-64 rounded-xl" />
            <Skeleton className="h-10 w-80 rounded-xl" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error || !cmsData) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-brand-100 shadow-sm">
        <div className="w-14 h-14 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">
          {t('cms.home.load_error_title')}
        </h3>
        <p className="text-slate-600 text-sm mb-6">{error}</p>
        <Button onClick={loadData} variant="primary">
          <RefreshCw className="w-4 h-4" />
          {t('cms.home.retry_button')}
        </Button>
      </div>
    )
  }

  const { hero, hero_slides = [], stats, about_preview, partners } = cmsData

  return (
    <div className="space-y-16 sm:space-y-20 pb-16">
      {/* Section 1: Redesigned Editorial Cinematic Hero with Random Hijabi Slideshow */}
      <HeroSection hero={hero} slides={hero_slides} />

      {/* Section 2: Redesigned Modern Architectural Impact Section */}
      <ImpactStatsSection stats={stats} />

      {/* Section 3: About Preview */}
      <section>
        <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex-1 space-y-4">
            <Badge variant="warning">
              {t('cms.home.about_badge')}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
              {about_preview.tagline || t('cms.home.about_fallback_tagline')}
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {about_preview.summary || t('cms.home.about_fallback_summary')}
            </p>
            <div className="pt-2">
              <Link to="/about">
                <Button variant="outline" className="rounded-xl group">
                  <span>{t('cms.home.read_more')}</span>
                  <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="w-full md:w-80 bg-brand-50/60 rounded-2xl p-6 border border-brand-100/80 space-y-4 text-center">
            <BrandLogo variant="center" size="lg" className="h-24 mx-auto" />
            <h4 className="font-bold text-slate-900 text-lg">
              {t('cms.home.community_card_title')}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {about_preview.story_short || t('cms.home.community_card_desc')}
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: Partners */}
      {partners && partners.length > 0 && (
        <section>
          <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
              {t('cms.home.partners_title')}
            </h3>
            <p className="text-slate-500 text-sm">
              {t('cms.home.partners_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {partners.map((partner) => (
              <a
                key={partner.id}
                href={partner.website_url || '#'}
                target={partner.website_url ? '_blank' : '_self'}
                rel="noreferrer"
                className="group bg-white rounded-2xl border border-slate-100 p-6 flex flex-col items-center justify-center text-center hover:border-brand-200 hover:shadow-md transition-all duration-200"
              >
                <div className="h-16 w-full flex items-center justify-center mb-3">
                  <img
                    src={partner.logo_url}
                    alt={partner.name}
                    className="max-h-12 max-w-[140px] object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700 group-hover:text-brand-700 transition-colors">
                  {partner.name}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Section 5: Join Team CTA */}
      <section>
        <div className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center sm:text-start max-w-xl">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {t('cms.home.join_cta_title')}
            </h3>
            <p className="text-brand-100 text-sm sm:text-base leading-relaxed">
              {t('cms.home.join_cta_desc')}
            </p>
          </div>

          <Link to="/join" className="shrink-0">
            <Button
              variant="secondary"
              size="lg"
              className="rounded-xl px-8 font-black shadow-lg shadow-black/10 text-slate-900"
            >
              {t('cms.home.join_cta_button')}
            </Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
