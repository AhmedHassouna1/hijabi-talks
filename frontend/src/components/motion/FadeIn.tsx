import React from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'

export interface FadeInProps extends HTMLMotionProps<'div'> {
  delay?: number
  duration?: number
  direction?: 'up' | 'down' | 'none'
  distance?: number
  children: React.ReactNode
}

export const FadeIn: React.FC<FadeInProps> = ({
  children,
  delay = 0,
  duration = 0.35,
  direction = 'up',
  distance = 12,
  className = '',
  ...props
}) => {
  const getInitialY = () => {
    if (direction === 'up') return distance
    if (direction === 'down') return -distance
    return 0
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: getInitialY() }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: getInitialY() }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Custom smooth ease
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}
