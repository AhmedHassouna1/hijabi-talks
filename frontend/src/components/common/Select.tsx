import React, { useState, useRef, useEffect, useCallback, forwardRef } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, Check, Search } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'

export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

export interface SelectProps {
  label?: string
  hint?: string
  error?: string
  options: SelectOption[]
  value?: string | number
  defaultValue?: string | number
  onChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void
  onValueChange?: (value: string) => void
  placeholder?: string
  searchable?: boolean
  size?: 'sm' | 'md'
  fullWidth?: boolean
  disabled?: boolean
  required?: boolean
  name?: string
  id?: string
  className?: string
}

interface MenuPosition {
  top: number
  left: number
  width: number
  openUpward: boolean
  maxHeight: number
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      label,
      hint,
      error,
      options,
      value,
      defaultValue,
      onChange,
      onValueChange,
      placeholder,
      searchable,
      size = 'md',
      fullWidth = true,
      disabled = false,
      required = false,
      name,
      id,
      className = '',
    },
    ref
  ) => {
    const { language } = useLanguage()
    const isRtl = language === 'ar'

    const isControlled = value !== undefined
    const [internalValue, setInternalValue] = useState<string>(
      defaultValue !== undefined
        ? String(defaultValue)
        : options[0]
          ? String(options[0].value)
          : ''
    )

    const currentValue = isControlled ? String(value) : internalValue
    const selectedOption = options.find((o) => String(o.value) === currentValue)

    const [isOpen, setIsOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [highlightedIndex, setHighlightedIndex] = useState<number>(-1)
    const [menuPos, setMenuPos] = useState<MenuPosition>({
      top: 0,
      left: 0,
      width: 200,
      openUpward: false,
      maxHeight: 260,
    })

    const containerRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const menuRef = useRef<HTMLDivElement>(null)
    const searchInputRef = useRef<HTMLInputElement>(null)

    const setMergedRef = useCallback(
      (node: HTMLButtonElement | null) => {
        triggerRef.current = node
        if (typeof ref === 'function') {
          ref(node)
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node
        }
      },
      [ref]
    )

    const showSearch = searchable ?? options.length > 8

    const filteredOptions = searchQuery.trim()
      ? options.filter((opt) =>
          opt.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
        )
      : options

    const updatePosition = useCallback(() => {
      const el = triggerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const spaceBelow = viewportHeight - rect.bottom - 12
      const spaceAbove = rect.top - 12
      const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow
      const maxHeight = Math.min(280, Math.max(140, openUpward ? spaceAbove : spaceBelow))

      setMenuPos({
        top: openUpward ? rect.top - 6 : rect.bottom + 6,
        left: rect.left,
        width: Math.max(rect.width, 160),
        openUpward,
        maxHeight,
      })
    }, [])

    useEffect(() => {
      if (!isOpen) return
      updatePosition()

      const handleOutsideClick = (e: MouseEvent) => {
        const target = e.target as Node
        if (
          containerRef.current?.contains(target) ||
          menuRef.current?.contains(target)
        ) {
          return
        }
        setIsOpen(false)
      }

      const handleScrollOrResize = (e: Event) => {
        if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) {
          return
        }
        updatePosition()
      }

      document.addEventListener('mousedown', handleOutsideClick)
      window.addEventListener('resize', updatePosition)
      window.addEventListener('scroll', handleScrollOrResize, true)

      return () => {
        document.removeEventListener('mousedown', handleOutsideClick)
        window.removeEventListener('resize', updatePosition)
        window.removeEventListener('scroll', handleScrollOrResize, true)
      }
    }, [isOpen, updatePosition])

    useEffect(() => {
      if (isOpen) {
        setSearchQuery('')
        const idx = options.findIndex((o) => String(o.value) === currentValue)
        setHighlightedIndex(idx >= 0 ? idx : 0)
        if (showSearch) {
          requestAnimationFrame(() => searchInputRef.current?.focus())
        }
      }
    }, [isOpen, currentValue, options, showSearch])

    const selectOption = (opt: SelectOption) => {
      if (opt.disabled) return
      const nextVal = String(opt.value)
      if (!isControlled) {
        setInternalValue(nextVal)
      }
      onValueChange?.(nextVal)
      if (onChange) {
        const syntheticEvent = {
          target: { value: nextVal, name: name ?? '' },
          currentTarget: { value: nextVal, name: name ?? '' },
        } as unknown as React.ChangeEvent<HTMLSelectElement>
        onChange(syntheticEvent)
      }
      setIsOpen(false)
      triggerRef.current?.focus()
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (disabled) return

      if (!isOpen) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          setIsOpen(true)
        }
        return
      }

      if (e.key === 'Escape') {
        e.preventDefault()
        setIsOpen(false)
        triggerRef.current?.focus()
        return
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setHighlightedIndex((prev) => {
          const next = prev + 1
          return next >= filteredOptions.length ? 0 : next
        })
        return
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setHighlightedIndex((prev) => {
          const next = prev - 1
          return next < 0 ? filteredOptions.length - 1 : next
        })
        return
      }

      if (e.key === 'Enter' && highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
        e.preventDefault()
        selectOption(filteredOptions[highlightedIndex])
      }
    }

    const selectId =
      id || (label ? `select-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined)

    const sizeStyles =
      size === 'sm'
        ? 'text-xs rounded-xl ps-3.5 pe-9 py-2'
        : 'text-sm rounded-xl ps-4 pe-10 py-2.5'

    return (
      <div
        ref={containerRef}
        className={`${fullWidth ? 'w-full' : 'inline-block'} space-y-1.5`}
      >
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-slate-700 select-none"
          >
            {label}
          </label>
        )}

        <div className="relative">
          {required && (
            <input
              type="text"
              tabIndex={-1}
              aria-hidden="true"
              required
              value={currentValue}
              onChange={() => {}}
              className="sr-only"
            />
          )}

          <button
            ref={setMergedRef}
            id={selectId}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            onClick={() => !disabled && setIsOpen((prev) => !prev)}
            onKeyDown={handleKeyDown}
            className={`
              w-full relative flex items-center justify-between text-start border bg-white transition-all duration-150 cursor-pointer select-none
              ${sizeStyles}
              ${
                isOpen
                  ? 'border-brand-600 ring-2 ring-brand-500/20 shadow-xs'
                  : error
                    ? 'border-red-400 hover:border-red-500'
                    : 'border-slate-200 hover:border-slate-300 shadow-2xs'
              }
              disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
              ${className}
            `}
          >
            <span
              className={`truncate ${
                selectedOption ? 'text-slate-900 font-medium' : 'text-slate-400'
              }`}
            >
              {selectedOption
                ? selectedOption.label
                : placeholder || (isRtl ? 'اختر...' : 'Select...')}
            </span>

            <span
              className={`absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-brand-600' : ''
              }`}
            >
              <ChevronDown className="w-4 h-4" />
            </span>
          </button>
        </div>

        {error ? (
          <p className="text-red-600 text-[11px] font-medium leading-tight">{error}</p>
        ) : hint ? (
          <p className="text-slate-400 text-[11px] leading-tight">{hint}</p>
        ) : null}

        {typeof document !== 'undefined' &&
          createPortal(
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  ref={menuRef}
                  dir={isRtl ? 'rtl' : 'ltr'}
                  role="listbox"
                  onKeyDown={handleKeyDown}
                  initial={{ opacity: 0, scale: 0.97, y: menuPos.openUpward ? 6 : -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97, y: menuPos.openUpward ? 6 : -6 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    position: 'fixed',
                    top: menuPos.openUpward ? undefined : menuPos.top,
                    bottom: menuPos.openUpward ? window.innerHeight - menuPos.top : undefined,
                    left: menuPos.left,
                    width: menuPos.width,
                    zIndex: 9999,
                  }}
                  className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/90 shadow-[0_18px_45px_-12px_rgba(15,23,42,0.18)] overflow-hidden"
                >
                  {showSearch && (
                    <div className="p-2 border-b border-slate-100 bg-slate-50/70">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value)
                            setHighlightedIndex(0)
                          }}
                          placeholder={isRtl ? 'بحث...' : 'Search...'}
                          className="w-full ps-8 pe-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-brand-500"
                        />
                      </div>
                    </div>
                  )}

                  <div
                    style={{ maxHeight: menuPos.maxHeight }}
                    className="overflow-y-auto p-1.5 space-y-0.5"
                  >
                    {filteredOptions.length === 0 ? (
                      <div className="py-5 px-3 text-center text-xs text-slate-400">
                        {isRtl ? 'لا توجد نتائج مطابقة' : 'No matching options'}
                      </div>
                    ) : (
                      filteredOptions.map((opt, idx) => {
                        const isSelected = String(opt.value) === currentValue
                        const isHighlighted = idx === highlightedIndex
                        return (
                          <button
                            key={`${opt.value}-${idx}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            disabled={opt.disabled}
                            onMouseEnter={() => setHighlightedIndex(idx)}
                            onClick={() => selectOption(opt)}
                            className={`
                              w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-xs sm:text-[13px] text-start transition-colors cursor-pointer
                              ${
                                opt.disabled
                                  ? 'opacity-45 cursor-not-allowed text-slate-400'
                                  : isSelected
                                    ? 'bg-brand-50 text-brand-800 font-semibold'
                                    : isHighlighted
                                      ? 'bg-slate-100/80 text-slate-900 font-medium'
                                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                              }
                            `}
                          >
                            <span className="truncate">{opt.label}</span>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-brand-700 shrink-0" />
                            )}
                          </button>
                        )
                      })
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </div>
    )
  }
)

Select.displayName = 'Select'
