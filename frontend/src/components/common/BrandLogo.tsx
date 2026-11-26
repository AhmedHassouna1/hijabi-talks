import React from 'react'

export type BrandLogoVariant =
  | 'horizontal'
  | 'horizontal-stroke'
  | 'center'
  | 'center-stroke'

export type BrandLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'

interface BrandLogoProps {
  /**
   * - `horizontal`: Wide logo without stroke (light backgrounds, navbars, headers)
   * - `horizontal-stroke`: Wide logo with white stroke (dark/gradient backgrounds, footer, tickets)
   * - `center`: Stacked centered logo without stroke (auth cards, collapsed sidebar, about cards)
   * - `center-stroke`: Stacked centered logo with white stroke (dark centered hero/cards)
   */
  variant?: BrandLogoVariant
  size?: BrandLogoSize
  className?: string
  alt?: string
}

const LOGO_SOURCES: Record<BrandLogoVariant, string> = {
  horizontal: '/assets/images/Hijabi%20Talks%20png%20HQ.png',
  'horizontal-stroke': '/assets/images/hijabi%20talks%20png%20with%20stroke.png',
  center: '/assets/images/HIJABI%20TALKS%20CENTER%20NO%20STROKE%20PNG.png',
  'center-stroke': '/assets/images/hijabi%20talks%20center%20png%20stroke.png',
}

const SIZE_CLASSES: Record<BrandLogoVariant, Record<BrandLogoSize, string>> = {
  horizontal: {
    xs: 'h-6 w-auto',
    sm: 'h-8 w-auto',
    md: 'h-10 w-auto',
    lg: 'h-12 w-auto',
    xl: 'h-14 w-auto',
  },
  'horizontal-stroke': {
    xs: 'h-6 w-auto',
    sm: 'h-8 w-auto',
    md: 'h-10 w-auto',
    lg: 'h-12 w-auto',
    xl: 'h-14 w-auto',
  },
  center: {
    xs: 'h-8 w-auto',
    sm: 'h-10 w-auto',
    md: 'h-16 w-auto',
    lg: 'h-20 w-auto',
    xl: 'h-28 w-auto',
  },
  'center-stroke': {
    xs: 'h-8 w-auto',
    sm: 'h-10 w-auto',
    md: 'h-16 w-auto',
    lg: 'h-20 w-auto',
    xl: 'h-28 w-auto',
  },
}

/**
 * Renders the official Hijabi Talks brand logo in the appropriate layout and background variant
 * while preserving the exact aspect ratio of each asset.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  className = '',
  alt = 'Hijabi Talks',
}) => {
  return (
    <img
      src={LOGO_SOURCES[variant]}
      alt={alt}
      draggable={false}
      className={`object-contain select-none shrink-0 ${SIZE_CLASSES[variant][size]} ${className}`}
    />
  )
}
