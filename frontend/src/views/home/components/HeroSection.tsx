import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  HeartHandshake,
  Sparkles,
  Ticket,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import type { HeroSlide } from '../../../types/cms'

interface HeroSectionProps {
  hero: Record<string, any>
  slides: HeroSlide[]
}

const SLIDE_INTERVAL_MS = 5800

function buildShuffledQueue(slides: HeroSlide[], avoidFirstId?: number): HeroSlide[] {
  const copy = [...slides]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = copy[i]!
    copy[i] = copy[j]!
    copy[j] = temp
  }

  if (copy.length > 1 && avoidFirstId !== undefined && copy[0]?.id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1))
    const temp = copy[0]!
    copy[0] = copy[swapIdx]!
    copy[swapIdx] = temp
  }

  return copy
}

export const HeroSection: React.FC<HeroSectionProps> = ({ hero, slides }) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight

  const activeSlides = useMemo(
    () => slides.filter((s) => s.is_active && Boolean(s.image_url)),
    [slides]
  )

  const [queue, setQueue] = useState<HeroSlide[]>(() => buildShuffledQueue(activeSlides))
  const [queueIndex, setQueueIndex] = useState<number>(0)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    setQueue(buildShuffledQueue(activeSlides))
    setQueueIndex(0)
  }, [activeSlides])

  const currentSlide = queue[queueIndex] || activeSlides[0] || null

  // Preload next slide in the shuffled queue for seamless transitions
  useEffect(() => {
    if (queue.length <= 1) return
    const nextSlide = queue[(queueIndex + 1) % queue.length]
    if (nextSlide?.image_url) {
      const img = new Image()
      img.src = nextSlide.image_url
    }
  }, [queue, queueIndex])

  // Continuous random rotation timer
  useEffect(() => {
    if (activeSlides.length <= 1) return

    timerRef.current = window.setTimeout(() => {
      if (queueIndex + 1 < queue.length) {
        setQueueIndex((prev) => prev + 1)
      } else {
        const lastId = queue[queueIndex]?.id
        const nextCycle = buildShuffledQueue(activeSlides, lastId)
        setQueue(nextCycle)
        setQueueIndex(0)
      }
    }, SLIDE_INTERVAL_MS)

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [activeSlides, queue, queueIndex])

  const handleSelectSlide = (slideId: number) => {
    const idxInQueue = queue.findIndex((s) => s.id === slideId)
    if (idxInQueue !== -1) {
      setQueueIndex(idxInQueue)
      return
    }
    const target = activeSlides.find((s) => s.id === slideId)
    if (target) {
      const rest = buildShuffledQueue(
        activeSlides.filter((s) => s.id !== slideId),
        slideId
      )
      setQueue([target, ...rest])
      setQueueIndex(0)
    }
  }

  const showFeaturedEvent =
    hero.hero_show_featured_event === undefined
      ? true
      : hero.hero_show_featured_event === true ||
        hero.hero_show_featured_event === 'true' ||
        hero.hero_show_featured_event === 1 ||
        hero.hero_show_featured_event === '1'

  return (
    <section className="relative">
      <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-brand-950 shadow-[0_24px_70px_-24px_rgba(8,46,53,0.55)] border border-brand-900/30 min-h-[540px] sm:min-h-[600px] lg:min-h-[640px] flex flex-col justify-between">
        {/* Background Slideshow Layer */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-brand-950">
          <AnimatePresence mode="sync" initial={false}>
            {currentSlide ? (
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  opacity: { duration: 1.15, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 7.2, ease: 'easeOut' },
                }}
                className="absolute inset-0"
              >
                <img
                  src={currentSlide.image_url}
                  alt={currentSlide.caption || hero.hero_title || 'Hijabi Talks'}
                  className="w-full h-full object-cover object-top sm:object-[center_20%]"
                />
              </motion.div>
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-slate-900" />
            )}
          </AnimatePresence>

          {/* Multi-layer directional scrim for guaranteed high-contrast text legibility */}
          <div
            className={`absolute inset-0 pointer-events-none ${
              isRtl
                ? 'bg-gradient-to-l from-[#062228]/92 via-[#092d35]/72 to-[#062228]/20'
                : 'bg-gradient-to-r from-[#062228]/92 via-[#092d35]/72 to-[#062228]/20'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/35 pointer-events-none" />

          {/* Subtle ambient brand glow accents */}
          <div className="absolute -top-24 start-0 w-80 h-80 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 end-10 w-80 h-80 rounded-full bg-lavender-400/15 blur-3xl pointer-events-none" />
        </div>

        {/* Main Hero Content Grid */}
        <div className="relative z-10 flex-1 flex flex-col justify-between px-6 pt-10 pb-7 sm:px-10 sm:pt-14 sm:pb-9 lg:px-14 lg:pt-16 lg:pb-10 gap-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end my-auto">
            {/* Primary Editorial Column */}
            <div
              className={`${
                showFeaturedEvent ? 'lg:col-span-7 xl:col-span-7' : 'lg:col-span-8 xl:col-span-7'
              } space-y-5 sm:space-y-6 text-start`}
            >
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-semibold shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-lavender-300 shrink-0" />
                  <span>{hero.hero_badge || t('cms.home.upcoming_event_badge')}</span>
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="text-3xl sm:text-5xl lg:text-[3.35rem] xl:text-[3.75rem] font-black text-white tracking-tight leading-[1.2] drop-shadow-xs break-words"
              >
                {hero.hero_title || t('cms.home.hero_fallback_title')}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-sm sm:text-base lg:text-lg text-white/85 leading-relaxed max-w-xl font-medium"
              >
                {hero.hero_subtitle || t('cms.home.hero_fallback_subtitle')}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28 }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <Link to={hero.hero_cta_primary_url || '/events'} className="w-full sm:w-auto">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full sm:w-auto justify-center whitespace-nowrap rounded-xl px-6 py-3.5 bg-gradient-to-r from-brand-500 via-brand-600 to-cerulean-600 hover:from-brand-400 hover:via-brand-500 hover:to-cerulean-500 text-white border-0 shadow-xl shadow-brand-950/40 group"
                  >
                    <span>{hero.hero_cta_primary_text || t('cms.home.explore_events')}</span>
                    <ArrowIcon className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                  </Button>
                </Link>

                <Link to={hero.hero_cta_secondary_url || '/donate'} className="w-full sm:w-auto">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto justify-center whitespace-nowrap rounded-xl px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border-white/25 hover:border-white/40 backdrop-blur-md"
                  >
                    <HeartHandshake className="w-4 h-4 text-lavender-200 shrink-0" />
                    <span>{hero.hero_cta_secondary_text || t('cms.home.support_donation')}</span>
                  </Button>
                </Link>
              </motion.div>
            </div>

            {/* Compact Floating Glass Spotlight Card (Optional — controlled by Admin CMS) */}
            {showFeaturedEvent && (
              <div className="lg:col-span-5 xl:col-span-5 flex lg:justify-end">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.3 }}
                  className="w-full max-w-md lg:max-w-sm rounded-2xl bg-slate-950/45 backdrop-blur-xl border border-white/15 p-5 sm:p-6 text-white shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-lavender-400/20 border border-lavender-300/30 text-lavender-100 text-[11px] font-bold">
                      <Calendar className="w-3.5 h-3.5 text-lavender-200 shrink-0" />
                      <span>
                        {hero.hero_featured_event_badge || t('cms.home.upcoming_event_badge')}
                      </span>
                    </span>
                    {(hero.hero_featured_event_year || '2026') && (
                      <span className="text-[11px] font-semibold text-white/65 tracking-wider">
                        {hero.hero_featured_event_year || '2026'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {hero.hero_featured_event_title || t('cms.home.upcoming_event_title')}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-white/75 leading-relaxed line-clamp-2">
                      {hero.hero_featured_event_desc || t('cms.home.upcoming_event_desc')}
                    </p>
                  </div>

                  <Link
                    to={hero.hero_featured_event_cta_url || '/events'}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-brand-900 hover:bg-brand-50 text-xs sm:text-sm font-extrabold transition-all shadow-md group whitespace-nowrap"
                  >
                    <Ticket className="w-4 h-4 text-brand-600 shrink-0" />
                    <span>{hero.hero_featured_event_cta_text || t('cms.home.book_ticket')}</span>
                    <ArrowIcon className="w-3.5 h-3.5 text-brand-600 shrink-0 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
                  </Link>
                </motion.div>
              </div>
            )}
          </div>

          {/* Bottom Gallery Indicator & Caption Bar */}
          {activeSlides.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div className="min-h-[20px]">
                <AnimatePresence mode="wait">
                  {currentSlide?.caption && (
                    <motion.p
                      key={`caption-${currentSlide.id}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.4 }}
                      className="text-xs text-white/75 font-medium flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-lavender-300 shrink-0" />
                      <span>{currentSlide.caption}</span>
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {activeSlides.length > 1 && (
                <div
                  className="flex items-center gap-2"
                  role="tablist"
                  aria-label={t('cms.home.hero_gallery_label')}
                >
                  {activeSlides.map((slide, index) => {
                    const isCurrent = currentSlide?.id === slide.id
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        aria-label={`${t('cms.home.hero_slide_label')} ${index + 1}`}
                        onClick={() => handleSelectSlide(slide.id)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                          isCurrent
                            ? 'w-7 bg-white shadow-sm'
                            : 'w-2 bg-white/35 hover:bg-white/65'
                        }`}
                      />
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
