import React, { useEffect, useMemo, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'framer-motion'

export interface AnimatedCounterProps {
  /** Target value, e.g. "35+ فعالية ملهمة", "+12,000", "98%", or 250 */
  value: string | number
  /** Animation duration in seconds */
  duration?: number
  className?: string
}

interface ParsedStat {
  prefix: string
  target: number
  suffix: string
  decimals: number
  useGrouping: boolean
  isNumeric: boolean
}

function parseStatValue(raw: string | number): ParsedStat {
  const str = String(raw).trim()
  const match = str.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/)

  if (!match) {
    return {
      prefix: '',
      target: 0,
      suffix: str,
      decimals: 0,
      useGrouping: false,
      isNumeric: false,
    }
  }

  const prefix = match[1] ?? ''
  const numPart = match[2] ?? ''
  const suffix = match[3] ?? ''
  const useGrouping = numPart.includes(',')
  const cleanNum = numPart.replace(/,/g, '')
  const decimalIdx = cleanNum.indexOf('.')
  const decimals = decimalIdx >= 0 ? cleanNum.length - decimalIdx - 1 : 0
  const target = Number.parseFloat(cleanNum)

  if (Number.isNaN(target)) {
    return {
      prefix: '',
      target: 0,
      suffix: str,
      decimals: 0,
      useGrouping: false,
      isNumeric: false,
    }
  }

  return {
    prefix,
    target,
    suffix,
    decimals,
    useGrouping,
    isNumeric: true,
  }
}

function formatStatNumber(
  value: number,
  decimals: number,
  useGrouping: boolean
): string {
  const rounded =
    decimals > 0
      ? Number(value.toFixed(decimals))
      : Math.round(value)

  if (useGrouping) {
    return rounded.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  }

  return decimals > 0 ? rounded.toFixed(decimals) : String(rounded)
}

/**
 * Animates a numeric stat from 0 up to its target value when scrolled into view,
 * preserving any surrounding prefix, suffix, or thousand-separator formatting.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  duration = 1.8,
  className = '',
}) => {
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true, amount: 0.3 })
  const prefersReducedMotion = useReducedMotion()

  const parsed = useMemo(() => parseStatValue(value), [value])
  const [displayNumber, setDisplayNumber] = useState<number>(0)

  useEffect(() => {
    if (!parsed.isNumeric || prefersReducedMotion || !isInView) return

    const controls = animate(0, parsed.target, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayNumber(latest)
      },
    })

    return () => controls.stop()
  }, [isInView, parsed.isNumeric, parsed.target, duration, prefersReducedMotion])

  if (!parsed.isNumeric) {
    return (
      <span ref={ref} className={className}>
        {value}
      </span>
    )
  }

  const activeNumber = prefersReducedMotion
    ? parsed.target
    : isInView
      ? displayNumber
      : 0

  const formatted = formatStatNumber(
    activeNumber,
    parsed.decimals,
    parsed.useGrouping
  )

  return (
    <span ref={ref} className={`tabular-nums ${className}`.trim()}>
      {parsed.prefix}
      {formatted}
      {parsed.suffix}
    </span>
  )
}
