import React from 'react'

export interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: string
  description?: string
  disabled?: boolean
  className?: string
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
}) => {
  return (
    <label
      className={`inline-flex items-center gap-3 select-none cursor-pointer ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative inline-flex items-center">
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${
            checked ? 'bg-brand-700' : 'bg-slate-200'
          }`}
        />
        <div
          className={`absolute top-1 start-1 bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ease-in-out ${
            checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0'
          }`}
        />
      </div>

      {(label || description) && (
        <div className="space-y-0.5">
          {label && <span className="block text-xs font-semibold text-slate-800">{label}</span>}
          {description && <span className="block text-[11px] text-slate-500">{description}</span>}
        </div>
      )}
    </label>
  )
}
