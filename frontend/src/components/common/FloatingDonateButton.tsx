import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowRight, Heart, Sparkles, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../../context/LanguageContext'
import { DonateFlowingThreads } from './DonateFlowingThreads'

const STORAGE_KEY = 'hijabi_talks_donate_docked'

const FLOATING_HEARTS = [
  { id: 1, xOffset: -20, delay: 0, duration: 2.3 },
  { id: 2, xOffset: 18, delay: 0.85, duration: 2.5 },
  { id: 3, xOffset: 0, delay: 1.6, duration: 2.1 },
]

/**
 * Two-stage floating "Donate Now" CTA:
 * 1. Spotlight Center Mode: shown once per session on initial platform load.
 *    User can click to donate or click "Move to side" (or Escape/backdrop) to dock it.
 * 2. Docked Side-Middle Mode: stays fixed vertically centered on the side of every
 *    public page (hidden on `/donate*`), compact on mobile to avoid overlapping text.
 */
export const FloatingDonateButton: React.FC = () => {
  const { t, direction } = useLanguage()
  const location = useLocation()
  const prefersReducedMotion = useReducedMotion()

  const isDonatePage = location.pathname.startsWith('/donate')

  const [isDocked, setIsDocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })

  const dockToSide = () => {
    setIsDocked(true)
    try {
      sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // Ignore storage restrictions
    }
  }

  useEffect(() => {
    if (isDocked || isDonatePage) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dockToSide()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDocked, isDonatePage])

  if (isDonatePage) return null

  const DockArrowIcon = direction === 'rtl' ? ArrowLeft : ArrowRight

  return (
    <AnimatePresence mode="wait">
      {!isDocked ? (
        /* Stage 1: Center-of-screen Spotlight Modal */
        <motion.div
          key="donate-spotlight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t('nav.donate_spotlight_title')}
        >
          {/* Backdrop */}
          <div
            onClick={dockToSide}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
          />

          {/* Spotlight Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.82, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.6,
              x: direction === 'rtl' ? -180 : 180,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="relative z-10 w-full max-w-sm rounded-3xl bg-white/95 p-6 sm:p-7 text-center shadow-2xl ring-1 ring-brand-200/70 backdrop-blur-md"
          >
            {/* Quick close / dock button in corner */}
            <button
              type="button"
              onClick={dockToSide}
              aria-label={t('nav.donate_dock_action')}
              className="absolute top-3.5 end-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-brand-50 hover:text-brand-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Callout badge + bouncing arrow */}
            <div className="mb-3 flex flex-col items-center gap-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-700 ring-1 ring-brand-200">
                <Sparkles className="h-3.5 w-3.5 text-lavender-600" />
                <span>{t('nav.donate_now_badge')}</span>
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
                {t('nav.donate_spotlight_title')}
              </h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                {t('nav.donate_spotlight_desc')}
              </p>
              {!prefersReducedMotion && (
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="mt-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand-100 text-brand-700"
                >
                  <ArrowDown className="h-3.5 w-3.5 stroke-[2.5]" />
                </motion.span>
              )}
            </div>

            {/* Eye-catching Donate CTA inside Spotlight */}
            <div className="relative my-4 inline-flex items-center justify-center">
              {!prefersReducedMotion && (
                <>
                  <motion.span
                    aria-hidden="true"
                    animate={{ opacity: [0.45, 0.85, 0.45], scale: [0.96, 1.14, 0.96] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute -inset-2 rounded-full bg-gradient-to-r from-lavender-400 via-cerulean-500 to-brand-600 blur-md"
                  />
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: [1, 1.45, 1.7], opacity: [0.7, 0.25, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                    className="pointer-events-none absolute -inset-1 rounded-full border-2 border-brand-500/75"
                  />
                  {FLOATING_HEARTS.map((item) => (
                    <motion.span
                      key={item.id}
                      aria-hidden="true"
                      initial={{ opacity: 0, y: 0, scale: 0.5 }}
                      animate={{
                        opacity: [0, 0.95, 0],
                        y: [-4, -36, -54],
                        x: [0, item.xOffset, item.xOffset * 1.2],
                        scale: [0.5, 1, 0.65],
                      }}
                      transition={{
                        duration: item.duration,
                        repeat: Infinity,
                        delay: item.delay,
                        repeatDelay: 0.7,
                        ease: 'easeOut',
                      }}
                      className="pointer-events-none absolute -top-1 start-1/2 -translate-x-1/2 text-lavender-500"
                    >
                      <Heart className="h-3 w-3 fill-current" />
                    </motion.span>
                  ))}
                </>
              )}

              <motion.div
                whileHover={prefersReducedMotion ? undefined : { scale: 1.07 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.95 }}
              >
                <Link
                  to="/donate"
                  onClick={dockToSide}
                  aria-label={t('nav.donate_now_aria')}
                  className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-brand-700 via-brand-600 to-lavender-600 px-7 py-4 text-sm sm:text-base font-extrabold text-white shadow-xl shadow-brand-600/45 ring-2 ring-white/60"
                >
                  {!prefersReducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ x: ['-150%', '260%'] }}
                      transition={{
                        duration: 1.05,
                        repeat: Infinity,
                        repeatDelay: 2,
                        ease: 'easeInOut',
                      }}
                      className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                    />
                  )}
                  <motion.span
                    aria-hidden="true"
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { scale: [1, 1.32, 1, 1.22, 1] }
                    }
                    transition={{
                      duration: 1.25,
                      repeat: Infinity,
                      repeatDelay: 0.7,
                      ease: 'easeInOut',
                    }}
                    className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white/25"
                  >
                    <Heart className="h-4 w-4 fill-current text-white" />
                  </motion.span>
                  <span className="relative">{t('nav.donate_now')}</span>
                  <Sparkles className="relative h-4 w-4 text-lavender-200" />
                </Link>
              </motion.div>
            </div>

            {/* Dismiss / Dock to side button */}
            <div className="mt-3">
              <button
                type="button"
                onClick={dockToSide}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <span>{t('nav.donate_dock_action')}</span>
                <DockArrowIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : (
        /* Stage 2: Docked Vertically Centered on the Side */
        <motion.div
          key="donate-docked"
          initial={{ opacity: 0, scale: 0.6, x: direction === 'rtl' ? -40 : 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="fixed top-1/2 -translate-y-1/2 end-2 sm:end-4 z-40"
        >
          <DonateFlowingThreads />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [0, -5, 0],
                    rotate: [0, 0, -3.5, 3.5, -2.5, 2, 0],
                  }
            }
            transition={{
              y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
              rotate: {
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
                times: [0, 0.7, 0.76, 0.82, 0.88, 0.94, 1],
              },
            }}
            className="relative"
          >
            {/* Radiant aura */}
            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                animate={{ opacity: [0.4, 0.8, 0.4], scale: [0.95, 1.12, 0.95] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-lavender-400 via-cerulean-500 to-brand-600 blur-md"
              />
            )}

            {/* Radar waves */}
            {!prefersReducedMotion && (
              <>
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.38, 1.6], opacity: [0.7, 0.25, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-0.5 rounded-full border-2 border-brand-500/75"
                />
                <motion.span
                  aria-hidden="true"
                  animate={{ scale: [1, 1.38, 1.6], opacity: [0.6, 0.2, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1, ease: 'easeOut' }}
                  className="pointer-events-none absolute -inset-0.5 rounded-full border-2 border-lavender-400/75"
                />
              </>
            )}

            {/* Orbiting dashed ring */}
            {!prefersReducedMotion && (
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -inset-2 rounded-full border border-dashed border-brand-400/60"
              >
                <span className="absolute -top-1 start-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-lavender-300 shadow-xs shadow-lavender-400" />
              </motion.div>
            )}

            {/* Live beacon dot */}
            {!prefersReducedMotion && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-0.5 -end-0.5 z-20 flex h-3 w-3"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lavender-300 opacity-90" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-lavender-400 ring-2 ring-white" />
              </span>
            )}

            <motion.div
              whileHover={prefersReducedMotion ? undefined : { scale: 1.08 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            >
              <Link
                to="/donate"
                aria-label={t('nav.donate_now_aria')}
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-brand-700 via-brand-600 to-lavender-600 px-3 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm font-extrabold text-white shadow-xl shadow-brand-600/45 ring-2 ring-white/50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lavender-300/80"
              >
                {!prefersReducedMotion && (
                  <motion.span
                    aria-hidden="true"
                    animate={{ x: ['-150%', '260%'] }}
                    transition={{
                      duration: 1.05,
                      repeat: Infinity,
                      repeatDelay: 2.3,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-y-0 start-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  />
                )}

                <motion.span
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1, 1.3, 1, 1.2, 1] }
                  }
                  transition={{
                    duration: 1.3,
                    repeat: Infinity,
                    repeatDelay: 0.8,
                    ease: 'easeInOut',
                  }}
                  className="relative flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-white/25"
                >
                  <Heart className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-current text-white" />
                </motion.span>

                <span className="relative sm:hidden">
                  {t('nav.donate_now_short')}
                </span>
                <span className="relative hidden sm:inline tracking-wide">
                  {t('nav.donate_now')}
                </span>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
