import React, { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLanguage } from '../../context/LanguageContext'

/**
 * Delicate, animated SVG silk threads and arrow guides that flow toward the
 * docked Donate button. Automatically mirrors between RTL (right-to-left)
 * and LTR (left-to-right) based on the active language direction.
 */
export const DonateFlowingThreads: React.FC = () => {
  const { direction } = useLanguage()
  const prefersReducedMotion = useReducedMotion()
  const uid = useId().replace(/:/g, '')

  const roseGradId = `donate-thread-brand-${uid}`
  const goldGradId = `donate-thread-gold-${uid}`
  const isRtl = direction === 'rtl'

  const mainPath = 'M 6 45 C 44 26, 92 64, 138 45'
  const upperPath = 'M 14 18 C 52 10, 94 34, 136 40'
  const lowerPath = 'M 14 72 C 52 80, 94 56, 136 50'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 end-full -translate-y-1/2 me-1.5 sm:me-2.5 select-none"
    >
      {/* Desktop & Tablet: graceful multi-thread SVG */}
      <svg
        viewBox="0 0 150 90"
        fill="none"
        className={`hidden sm:block w-28 md:w-36 h-auto overflow-visible ${
          isRtl ? '-scale-x-100' : ''
        }`}
      >
        <defs>
          <linearGradient id={roseGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#c5b3ea" stopOpacity="0" />
            <stop offset="35%" stopColor="#5595b1" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#158491" stopOpacity="0.92" />
          </linearGradient>

          <linearGradient id={goldGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#c5b3ea" stopOpacity="0" />
            <stop offset="45%" stopColor="#9373d3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#158491" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Base delicate threads */}
        <path
          d={mainPath}
          stroke={`url(#${roseGradId})`}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d={upperPath}
          stroke={`url(#${goldGradId})`}
          strokeWidth="1"
          strokeLinecap="round"
          strokeDasharray="3 4"
        />
        <path
          d={lowerPath}
          stroke={`url(#${roseGradId})`}
          strokeWidth="1"
          strokeLinecap="round"
          strokeDasharray="3 4"
        />

        {/* Animated flowing light pulses along threads */}
        {!prefersReducedMotion && (
          <>
            <motion.path
              d={mainPath}
              stroke="#82d1da"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="10 26"
              animate={{ strokeDashoffset: [36, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
              opacity={0.9}
            />
            <motion.path
              d={upperPath}
              stroke="#c5b3ea"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="6 24"
              animate={{ strokeDashoffset: [30, 0] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                delay: 0.35,
                ease: 'linear',
              }}
              opacity={0.85}
            />
            <motion.path
              d={lowerPath}
              stroke="#ad94e0"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="6 24"
              animate={{ strokeDashoffset: [30, 0] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                delay: 0.85,
                ease: 'linear',
              }}
              opacity={0.85}
            />
          </>
        )}

        {/* Delicate arrowheads pointing into the button */}
        <motion.g
          animate={prefersReducedMotion ? undefined : { x: [0, 3, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M 131 39.5 L 143 45 L 131 50.5"
            stroke="#158491"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 129 36.5 L 137 40 L 130.5 43.5"
            stroke="#9373d3"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.8}
          />
          <path
            d="M 129 53.5 L 137 50 L 130.5 46.5"
            stroke="#5595b1"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.8}
          />
        </motion.g>
      </svg>

      {/* Mobile: compact subtle thread & arrow so it never crowds small screens */}
      <svg
        viewBox="0 0 44 28"
        fill="none"
        className={`sm:hidden w-9 h-auto overflow-visible ${
          isRtl ? '-scale-x-100' : ''
        }`}
      >
        <defs>
          <linearGradient id={`${roseGradId}-sm`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#c5b3ea" stopOpacity="0" />
            <stop offset="100%" stopColor="#158491" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <path
          d="M 2 14 C 14 7, 24 21, 36 14"
          stroke={`url(#${roseGradId}-sm)`}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {!prefersReducedMotion && (
          <motion.path
            d="M 2 14 C 14 7, 24 21, 36 14"
            stroke="#82d1da"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="6 14"
            animate={{ strokeDashoffset: [20, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
          />
        )}
        <motion.path
          d="M 31 9.5 L 39 14 L 31 18.5"
          stroke="#158491"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={prefersReducedMotion ? undefined : { x: [0, 2.5, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    </div>
  )
}
