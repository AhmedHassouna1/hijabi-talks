import React, { forwardRef } from 'react'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
  error?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  fullWidth?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      hint,
      error,
      leftIcon,
      rightIcon,
      fullWidth = true,
      className = '',
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || (label ? `input-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined)

    return (
      <div className={`${fullWidth ? 'w-full' : 'inline-block'} space-y-1.5`}>
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold text-slate-700 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {leftIcon && (
            <div className="absolute start-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center w-4 h-4">
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={`
              w-full text-sm rounded-xl border bg-white text-slate-900 transition-all duration-150
              placeholder:text-slate-400
              focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600
              disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
              ${leftIcon ? 'ps-10' : 'ps-4'}
              ${rightIcon ? 'pe-10' : 'pe-4'}
              py-2.5
              ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-400/20' : 'border-slate-200 hover:border-slate-300'}
              ${className}
            `}
            {...props}
          />

          {rightIcon && (
            <div className="absolute end-3.5 top-1/2 -translate-y-1/2 text-slate-400 flex items-center justify-center w-4 h-4">
              {rightIcon}
            </div>
          )}
        </div>

        {error ? (
          <p className="text-red-600 text-[11px] font-medium leading-tight">{error}</p>
        ) : hint ? (
          <p className="text-slate-400 text-[11px] leading-tight">{hint}</p>
        ) : null}
      </div>
    )
  }
)

Input.displayName = 'Input'
