import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Sparkles,
  HeartHandshake,
  ArrowRight,
  ArrowLeft,
  Users,
  Award,
  RefreshCw,
  AlertCircle,
  Clock,
  MapPin,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Button } from '../../components/common/Button'
import { Badge } from '../../components/common/Badge'
import { Skeleton } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { SlideIn } from '../../components/motion/SlideIn'
import { AnimatedCounter } from '../../components/motion/AnimatedCounter'
import { BrandLogo } from '../../components/common/BrandLogo'
import { cmsService } from '../../api/cms'
import type { HomeCmsData } from '../../types/cms'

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
      setError(
        err.message ||
          (isRtl
            ? 'تعذر تحميل بيانات الصفحة الرئيسية، يرجى المحاولة لاحقاً.'
            : 'Failed to load home page content. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }, [language, isRtl])

  useEffect(() => {
    loadData()
  }, [loadData])

  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  if (loading) {
    return (
      <div className="space-y-16 py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex flex-col lg:flex-row items-center gap-10">
          <div className="flex-1 space-y-6 w-full">
            <Skeleton className="h-8 w-48 rounded-full" />
            <Skeleton className="h-14 w-3/4 rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <div className="flex gap-4">
              <Skeleton className="h-12 w-36 rounded-xl" />
              <Skeleton className="h-12 w-36 rounded-xl" />
            </div>
          </div>
          <div className="flex-1 w-full flex justify-center">
            <Skeleton className="h-80 w-full max-w-md rounded-3xl" />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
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
          {isRtl ? 'حدث خطأ في تحميل المحتوى' : 'Content Loading Error'}
        </h3>
        <p className="text-slate-600 text-sm mb-6">{error}</p>
        <Button onClick={loadData} variant="primary">
          <RefreshCw className="w-4 h-4" />
          {isRtl ? 'إعادة المحاولة' : 'Try Again'}
        </Button>
      </div>
    )
  }

  const { hero, stats, about_preview, partners } = cmsData

  return (
    <div className="space-y-20 pb-16">

      <section className="relative overflow-hidden pt-8 pb-12 lg:pt-16 lg:pb-24">

        <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-100/50 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-lavender-100/60 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">

            <div className="flex-1 text-center lg:text-start space-y-6 max-w-2xl">
              <FadeIn delay={0.1}>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs sm:text-sm font-semibold shadow-sm">
                  <Sparkles className="w-4 h-4 text-brand-500 animate-pulse" />
                  <span>{hero.hero_badge || t('cms.home.upcoming_event_badge')}</span>
                </div>
              </FadeIn>

              <FadeIn delay={0.2}>
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.2] break-words">
                  {hero.hero_title || (isRtl ? 'إلهام، تمكين، ومجتمع يصنع الفرق' : 'Inspiration, Empowerment & Impactful Community')}
                </h1>
              </FadeIn>

              <FadeIn delay={0.3}>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
                  {hero.hero_subtitle ||
                    (isRtl
                      ? 'منصة رائدة تحتضن فعاليات تفاعلية، ورش عمل قيادية، وحوارات ملهمة لكل فتاة تبحث عن التأثير والتميز بهويتها وأصالتها.'
                      : 'A leading platform hosting interactive events, leadership workshops, and inspiring talks for every woman seeking impact with identity and authenticity.')}
                </p>
              </FadeIn>

              <FadeIn delay={0.4}>
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                  <Link to={hero.hero_cta_primary_url || '/events'}>
                    <Button variant="primary" size="lg" className="rounded-xl shadow-lg shadow-brand-500/20 group">
                      <span>{hero.hero_cta_primary_text || t('cms.home.explore_events')}</span>
                      <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                    </Button>
                  </Link>

                  <Link to={hero.hero_cta_secondary_url || '/donate'}>
                    <Button variant="outline" size="lg" className="rounded-xl border-slate-300 hover:bg-slate-50">
                      <HeartHandshake className="w-4 h-4 text-brand-600" />
                      <span>{hero.hero_cta_secondary_text || t('cms.home.support_donation')}</span>
                    </Button>
                  </Link>
                </div>
              </FadeIn>
            </div>

            <div className="flex-1 w-full max-w-lg lg:max-w-none">
              <SlideIn from="bottom" delay={0.3}>
                <div className="relative mx-auto max-w-md lg:max-w-lg">

                  <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-400 via-lavender-300 to-brand-500 rounded-3xl blur-xl opacity-30 animate-pulse" />

                  <div className="relative bg-white/90 backdrop-blur-md rounded-3xl border border-white/60 p-6 sm:p-8 shadow-2xl space-y-6">

                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <Badge variant="info">
                        {t('cms.home.upcoming_event_badge')}
                      </Badge>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Calendar className="w-3.5 h-3.5 text-brand-500" />
                        <span>2026</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-xl font-bold text-slate-800 leading-snug">
                        {t('cms.home.upcoming_event_title')}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {t('cms.home.upcoming_event_desc')}
                      </p>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between text-xs text-slate-600 font-medium">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-brand-500" />
                        <span>{isRtl ? 'الرياض • مركز المؤتمرات' : 'Riyadh • Convention Center'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-lavender-600" />
                        <span>{isRtl ? '3 أيام ملهمة' : '3 Inspiring Days'}</span>
                      </div>
                    </div>

                    <Link to="/events" className="block">
                      <Button variant="secondary" className="w-full justify-center rounded-xl py-3 font-bold">
                        {t('cms.home.book_ticket')}
                      </Button>
                    </Link>
                  </div>
                </div>
              </SlideIn>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t('cms.home.impact_title')}
            </h2>
            <p className="text-slate-400 text-sm sm:text-base">
              {t('cms.home.impact_subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="min-w-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center space-y-2">
              <Calendar className="w-6 h-6 text-brand-400 mx-auto" />
              <div className="text-xl sm:text-2xl xl:text-3xl font-black text-white break-words leading-tight">
                <AnimatedCounter value={stats.events_count || '+35'} />
              </div>
              <div className="text-xs sm:text-sm text-slate-300 font-medium">{isRtl ? 'فعالية منجزة' : 'Events Held'}</div>
            </div>

            <div className="min-w-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center space-y-2">
              <Users className="w-6 h-6 text-lavender-400 mx-auto" />
              <div className="text-xl sm:text-2xl xl:text-3xl font-black text-white break-words leading-tight">
                <AnimatedCounter value={stats.attendees_count || '+12,000'} duration={2} />
              </div>
              <div className="text-xs sm:text-sm text-slate-300 font-medium">{isRtl ? 'حاضرة ومستفيدة' : 'Attendees'}</div>
            </div>

            <div className="min-w-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center space-y-2">
              <Award className="w-6 h-6 text-brand-400 mx-auto" />
              <div className="text-xl sm:text-2xl xl:text-3xl font-black text-white break-words leading-tight">
                <AnimatedCounter value={stats.satisfaction_rate || '98%'} />
              </div>
              <div className="text-xs sm:text-sm text-slate-300 font-medium">{isRtl ? 'نسبة الرضا' : 'Satisfaction'}</div>
            </div>

            <div className="min-w-0 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-5 text-center space-y-2">
              <HeartHandshake className="w-6 h-6 text-lavender-400 mx-auto" />
              <div className="text-xl sm:text-2xl xl:text-3xl font-black text-white break-words leading-tight">
                <AnimatedCounter value={stats.volunteers_count || '+250'} />
              </div>
              <div className="text-xs sm:text-sm text-slate-300 font-medium">{isRtl ? 'متطوعة وقائدة' : 'Volunteers'}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex-1 space-y-4">
            <Badge variant="warning">
              {t('cms.home.about_badge')}
            </Badge>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-snug">
              {about_preview.tagline || (isRtl ? 'صوت الفتاة المسلمة ومساحتها نحو الريادة' : 'The Voice and Space for Muslim Women Leading the Way')}
            </h2>
            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              {about_preview.summary ||
                (isRtl
                  ? 'انطلقت مبادرة Hijabi Talks لتكون المساحة الآمنة والملهمة التي تجمع الفتيات الرائدات لمشاركة تجاربهن وبناء شبكات علاقات متينة.'
                  : 'Hijabi Talks launched as a safe, inspiring space bringing pioneering women together to share experiences and build lasting networks.')}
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
              {isRtl ? 'مجتمع متماسك وطموح' : 'An Empowering Community'}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {about_preview.story_short ||
                (isRtl
                  ? 'ننمو معاً في بيئة تعزز الإتقان، الشغف، والأصالة لصنع غد أفضل.'
                  : 'Growing together in an environment that fosters excellence, passion, and authenticity for a better tomorrow.')}
            </p>
          </div>
        </div>
      </section>

      {partners && partners.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
