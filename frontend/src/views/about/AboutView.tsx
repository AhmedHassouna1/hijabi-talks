import React, { useEffect, useState, useCallback } from 'react'
import {
  Compass,
  Target,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Users2,
  RefreshCw,
  AlertCircle,
  Award,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { Skeleton } from '../../components/common/Skeleton'
import { FadeIn } from '../../components/motion/FadeIn'
import { BrandLogo } from '../../components/common/BrandLogo'
import { cmsService } from '../../api/cms'
import type { AboutCmsData } from '../../types/cms'

export const AboutView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [aboutData, setAboutData] = useState<AboutCmsData | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await cmsService.getAboutCms(language)
      setAboutData(data)
    } catch (err: any) {
      setError(
        err.message ||
          (isRtl
            ? 'تعذر تحميل بيانات صفحة من نحن، يرجى المحاولة لاحقاً.'
            : 'Failed to load about page content. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }, [language, isRtl])

  useEffect(() => {
    loadData()
  }, [loadData])

  if (loading) {
    return (
      <div className="space-y-12 py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-4 text-center max-w-xl mx-auto">
          <Skeleton className="h-8 w-32 mx-auto rounded-full" />
          <Skeleton className="h-12 w-3/4 mx-auto rounded-xl" />
          <Skeleton className="h-16 w-full mx-auto rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    )
  }

  if (error || !aboutData) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 text-center bg-white rounded-3xl border border-rose-100 shadow-sm">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">
          {isRtl ? 'حدث خطأ في تحميل البيانات' : 'Loading Error'}
        </h3>
        <p className="text-slate-600 text-sm mb-6">{error}</p>
        <Button onClick={loadData} variant="primary">
          <RefreshCw className="w-4 h-4" />
          {isRtl ? 'إعادة المحاولة' : 'Try Again'}
        </Button>
      </div>
    )
  }

  const { about, partners } = aboutData

  return (
    <div className="space-y-20 pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <FadeIn delay={0.05}>
          <BrandLogo variant="center" size="xl" className="h-28 sm:h-32 mx-auto mb-2" />
        </FadeIn>
        <FadeIn delay={0.1}>
          <Badge variant="info">
            {isRtl ? 'عن مبادرة Hijabi Talks' : 'About Hijabi Talks'}
          </Badge>
        </FadeIn>
        <FadeIn delay={0.2}>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-tight">
            {about.tagline || t('cms.about.page_title')}
          </h1>
        </FadeIn>
        <FadeIn delay={0.3}>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            {about.summary || t('cms.about.page_subtitle')}
          </p>
        </FadeIn>
      </section>

      <section className="bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">{t('cms.about.our_story')}</h2>
        </div>

        <p className="text-slate-600 leading-relaxed text-base sm:text-lg">
          {about.story_short ||
            (isRtl
              ? 'بدأنا كحلقات نقاشية شبابية ملهمة، ونمت المبادرة لتصبح ملتقى دولياً يجمع آلاف الحاضرات سنوياً من مختلف التخصصات والخلفيات لصناعة أثر ملموس.'
              : 'We started as inspiring youth discussion circles, growing into an international forum uniting thousands of attendees annually across diverse fields to create tangible impact.')}
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">

        <div className="bg-gradient-to-br from-primary-50/70 to-white rounded-3xl border border-primary-100 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 text-white flex items-center justify-center shadow-md shadow-primary-500/20">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{t('cms.about.vision_title')}</h3>
          <p className="text-slate-600 leading-relaxed">
            {about.vision ||
              (isRtl
                ? 'أن نكون المنصة العالمية الأولى في تمكين المرأة المسلمة وتأهيلها لتكون رائدة فاعلة ومؤثرة في مجتمعها مع الحفاظ على هويتها وقيمها.'
                : 'To be the premier global platform empowering Muslim women to become active, impactful leaders in their communities while upholding their identity and values.')}
          </p>
        </div>

        <div className="bg-gradient-to-br from-secondary-50/70 to-white rounded-3xl border border-secondary-100 p-8 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-secondary-600 text-white flex items-center justify-center shadow-md shadow-secondary-500/20">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">{t('cms.about.mission_title')}</h3>
          <p className="text-slate-600 leading-relaxed">
            {about.mission ||
              (isRtl
                ? 'تنظيم فعاليات ومؤتمرات وورش عمل بمعايير احترافية تعزز الثقة بالنفس، تصقل المهارات القيادية، وتتيح فرص حقيقية للتواصل والنمو.'
                : 'Organizing conferences, events, and workshops to professional standards that build confidence, sharpen leadership skills, and create real opportunities for connection and growth.')}
          </p>
        </div>
      </section>

      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {t('cms.about.values_title')}
          </h2>
          <p className="text-slate-500 text-sm">
            {isRtl ? 'المبادئ الراسخة التي تحكم كافة أنشطتنا وقراراتنا' : 'Core principles guiding all our programs'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center space-y-3 hover:border-primary-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">{isRtl ? 'الأصالة' : 'Authenticity'}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isRtl ? 'الاعتزاز بالهوية الإسلامية والقيم النبيلة في كل خطوة.' : 'Staying proud of identity and noble values in every step.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center space-y-3 hover:border-primary-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-secondary-50 text-secondary-600 flex items-center justify-center mx-auto">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">{isRtl ? 'التمكين' : 'Empowerment'}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isRtl ? 'صقل المهارات القيادية والمهنية وفتح آفاق الإبداع.' : 'Sharpening leadership skills and broadening creative horizons.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center space-y-3 hover:border-primary-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">{isRtl ? 'الأثر' : 'Impact'}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isRtl ? 'بناء مبادرات تحدث تغييراً ملموساً في حياة المشاركات.' : 'Creating initiatives that spark real, lasting change in lives.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center space-y-3 hover:border-primary-200 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-secondary-50 text-secondary-600 flex items-center justify-center mx-auto">
              <Users2 className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-slate-800 text-lg">{isRtl ? 'الأخوة' : 'Sisterhood'}</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isRtl ? 'بيئة داعمة تحتضن الطموحات وتبني شبكة علاقات أصيلة.' : 'A supportive space fostering ambitions and genuine networks.'}
            </p>
          </div>
        </div>
      </section>

      {partners && partners.length > 0 && (
        <section className="space-y-6 pt-6">
          <div className="text-center max-w-xl mx-auto">
            <h3 className="text-2xl font-bold text-slate-900">{t('cms.about.partners_heading')}</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col items-center justify-center text-center shadow-xs"
              >
                <div className="h-16 w-full flex items-center justify-center mb-2">
                  <img
                    src={partner.logo_url}
                    alt={partner.name}
                    className="max-h-12 max-w-[140px] object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                  />
                </div>
                <span className="text-xs font-semibold text-slate-700">{partner.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
