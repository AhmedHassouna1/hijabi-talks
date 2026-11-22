import React from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'
import { useLanguage } from '../../context/LanguageContext'

export interface SlideInProps extends HTMLMotionProps<'div'> {
  from?: 'inline-start' | 'inline-end' | 'top' | 'bottom'
  duration?: number
  delay?: number
  distance?: number
  children: React.ReactNode
}

export const SlideIn: React.FC<SlideInProps> = ({
  children,
  from = 'inline-start',
  duration = 0.35,
  delay = 0,
  distance = 24,
  className = '',
  ...props
}) => {
  const { direction } = useLanguage()

  const getOffset = () => {
    switch (from) {
      case 'inline-start':
        return { x: direction === 'rtl' ? distance : -distance, y: 0 }
      case 'inline-end':
        return { x: direction === 'rtl' ? -distance : distance, y: 0 }
      case 'top':
        return { x: 0, y: -distance }
      case 'bottom':
        return { x: 0, y: distance }
      default:
        return { x: 0, y: 0 }
    }
  }

  const offset = getOffset()

  return (
    <motion.div
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: offset.x, y: offset.y }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
