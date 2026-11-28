import React from 'react'

export interface AvatarProps {
  name: string
  src?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  status?: 'online' | 'busy' | 'offline'
  className?: string
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  status,
  className = '',
}) => {
  const getInitials = (str: string) => {
    const parts = str.trim().split(/\s+/)
    const p0 = parts[0]
    const p1 = parts[1]
    if (parts.length >= 2 && p0 && p1 && p0[0] && p1[0]) {
      return (p0[0] + p1[0]).toUpperCase()
    }
    return (str.slice(0, 2) || 'HT').toUpperCase()
  }

  const sizeStyles = {
    sm: 'w-7 h-7 text-[10px]',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-lg font-bold',
  }

  const statusStyles = {
    online: 'bg-emerald-500',
    busy: 'bg-brand-500',
    offline: 'bg-slate-400',
  }

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeStyles[size]} rounded-2xl object-cover border border-slate-200`}
        />
      ) : (
        <div
          className={`
            ${sizeStyles[size]} rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900
            text-white font-bold flex items-center justify-center shadow-xs border border-brand-300/30
          `}
        >
          {getInitials(name)}
        </div>
      )}

      {status && (
        <span
          className={`
            absolute -bottom-0.5 -end-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white
            ${statusStyles[status]}
          `}
        />
      )}
    </div>
  )
}
