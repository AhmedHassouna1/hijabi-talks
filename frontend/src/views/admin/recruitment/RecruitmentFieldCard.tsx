import React, { useState } from 'react'
import {
  ArrowUp,
  ArrowDown,
  Copy,
  Trash2,
  ChevronDown,
  ChevronUp,
  Plus,
  HelpCircle,
  ListChecks,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Button } from '../../../components/common/Button'
import { Badge } from '../../../components/common/Badge'
import type {
  RecruitmentField,
  RecruitmentFieldOption,
  RecruitmentFieldType,
} from '../../../types/recruitment'

const FIELD_TYPES: RecruitmentFieldType[] = [
  'text',
  'textarea',
  'select',
  'radio',
  'checkbox',
  'email',
  'phone',
  'file',
]

function slugifyOptionValue(text: string, fallbackIndex: number): string {
  const slug = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return slug || `option_${fallbackIndex + 1}_${Date.now().toString(36).slice(-4)}`
}

export interface RecruitmentFieldCardProps {
  field: RecruitmentField
  index: number
  total: number
  isCollapsed: boolean
  onToggleCollapse: () => void
  onChange: (patch: Partial<RecruitmentField>) => void
  onMoveUp: () => void
  onMoveDown: () => void
  onDuplicate: () => void
  onRemove: () => void
}

export const RecruitmentFieldCard: React.FC<RecruitmentFieldCardProps> = ({
  field,
  index,
  total,
  isCollapsed,
  onToggleCollapse,
  onChange,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onRemove,
}) => {
  const { t, language } = useLanguage()
  const isAr = language === 'ar'
  const [showPlaceholders, setShowPlaceholders] = useState(
    Boolean(field.placeholder_ar || field.placeholder_en)
  )

  const displayTitle =
    (isAr ? field.label_ar : field.label_en)?.trim() ||
    (isAr ? field.label_en : field.label_ar)?.trim() ||
    t('recruitment.admin.untitled_question')

  const typeLabel = t(`recruitment.admin.field_types.${field.type}`)
  const hasOptions = field.type === 'select' || field.type === 'radio'
  const supportsPlaceholder = field.type !== 'checkbox' && field.type !== 'file'

  const typeOptions = FIELD_TYPES.map((ft) => ({
    value: ft,
    label: t(`recruitment.admin.field_types.${ft}`),
  }))

  const handleAddOption = () => {
    const current = field.options || []
    const nextOpt: RecruitmentFieldOption = {
      value: `option_${current.length + 1}_${Date.now().toString(36).slice(-4)}`,
      label_ar: '',
      label_en: '',
    }
    onChange({ options: [...current, nextOpt] })
  }

  const handleOptionChange = (
    optIdx: number,
    patch: Partial<RecruitmentFieldOption>
  ) => {
    const current = field.options || []
    const updated = current.map((opt, i) => {
      if (i !== optIdx) return opt
      const merged = { ...opt, ...patch }
      // Auto-generate a clean value only if it was a temporary auto-generated one or empty
      if (
        patch.label_en !== undefined &&
        (!opt.value || opt.value.startsWith('option_'))
      ) {
        merged.value = slugifyOptionValue(patch.label_en, optIdx)
      }
      return merged
    })
    onChange({ options: updated })
  }

  const handleRemoveOption = (optIdx: number) => {
    const current = field.options || []
    onChange({ options: current.filter((_, i) => i !== optIdx) })
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 bg-slate-50/80 border-b border-slate-100">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer group"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-brand-100 text-brand-800 text-xs font-bold shrink-0">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-slate-900 truncate group-hover:text-brand-800 transition-colors">
                {displayTitle}
              </span>
              <Badge variant="neutral">
                {typeLabel}
              </Badge>
              {field.required ? (
                <Badge variant="warning">
                  {t('recruitment.admin.field_required_badge')}
                </Badge>
              ) : (
                <Badge variant="neutral">
                  {t('recruitment.admin.field_optional_badge')}
                </Badge>
              )}
            </div>
          </div>
        </button>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={index === 0}
            onClick={onMoveUp}
            title={t('recruitment.admin.move_up')}
            aria-label={t('recruitment.admin.move_up')}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={onMoveDown}
            title={t('recruitment.admin.move_down')}
            aria-label={t('recruitment.admin.move_down')}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            title={t('recruitment.admin.duplicate_field')}
            aria-label={t('recruitment.admin.duplicate_field')}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            title={
              isCollapsed
                ? t('recruitment.admin.expand_field')
                : t('recruitment.admin.collapse_field')
            }
            aria-label={
              isCollapsed
                ? t('recruitment.admin.expand_field')
                : t('recruitment.admin.collapse_field')
            }
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition-colors cursor-pointer"
          >
            {isCollapsed ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onRemove}
            title={t('recruitment.admin.delete_field')}
            aria-label={t('recruitment.admin.delete_field')}
            className="p-1.5 rounded-lg text-brand-500 hover:text-brand-700 hover:bg-brand-50 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      {!isCollapsed && (
        <div className="p-5 space-y-5">
          {/* Question Labels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              required
              dir="rtl"
              label={t('recruitment.admin.field_label_ar')}
              placeholder={t('recruitment.admin.field_label_ar_placeholder')}
              value={field.label_ar}
              onChange={(e) => onChange({ label_ar: e.target.value })}
            />
            <Input
              required
              dir="ltr"
              label={t('recruitment.admin.field_label_en')}
              placeholder={t('recruitment.admin.field_label_en_placeholder')}
              value={field.label_en}
              onChange={(e) => onChange({ label_en: e.target.value })}
            />
          </div>

          {/* Answer Format & Required Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <Select
              label={t('recruitment.admin.field_type')}
              value={field.type}
              onChange={(e) => {
                const newType = e.target.value as RecruitmentFieldType
                const needsOpts = newType === 'select' || newType === 'radio'
                onChange({
                  type: newType,
                  options:
                    needsOpts && (!field.options || field.options.length === 0)
                      ? [
                          {
                            value: `option_1_${Date.now().toString(36).slice(-4)}`,
                            label_ar: '',
                            label_en: '',
                          },
                        ]
                      : field.options,
                })
              }}
              options={typeOptions}
            />

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer hover:bg-slate-100/70 transition-colors">
              <div className="min-w-0">
                <span className="block text-sm font-semibold text-slate-800">
                  {t('recruitment.admin.field_required')}
                </span>
                <span className="block text-xs text-slate-500">
                  {t('recruitment.admin.field_required_hint')}
                </span>
              </div>
              <div className="relative inline-flex items-center shrink-0">
                <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => onChange({ required: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-slate-300 rounded-full peer peer-checked:bg-brand-800 transition-colors after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-4 rtl:peer-checked:after:-translate-x-4" />
              </div>
            </label>
          </div>

          {/* Visual Options Builder for Select / Radio */}
          {hasOptions && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ListChecks className="w-4 h-4 text-brand-700 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {t('recruitment.admin.field_options')}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {t('recruitment.admin.field_options_hint')}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddOption}
                >
                  <Plus className="w-3.5 h-3.5 me-1" />
                  <span>{t('recruitment.admin.add_option')}</span>
                </Button>
              </div>

              {(field.options || []).length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center bg-white rounded-lg border border-dashed border-slate-300">
                  {t('recruitment.admin.no_options_yet')}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {(field.options || []).map((opt, optIdx) => (
                    <div
                      key={`${opt.value}_${optIdx}`}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200"
                    >
                      <span className="hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 text-slate-500 text-xs font-semibold shrink-0">
                        {optIdx + 1}
                      </span>
                      <div className="flex-1">
                        <Input
                          required
                          dir="rtl"
                          placeholder={t('recruitment.admin.option_placeholder_ar')}
                          aria-label={t('recruitment.admin.option_label_ar')}
                          value={opt.label_ar}
                          onChange={(e) =>
                            handleOptionChange(optIdx, { label_ar: e.target.value })
                          }
                        />
                      </div>
                      <div className="flex-1">
                        <Input
                          required
                          dir="ltr"
                          placeholder={t('recruitment.admin.option_placeholder_en')}
                          aria-label={t('recruitment.admin.option_label_en')}
                          value={opt.label_en}
                          onChange={(e) =>
                            handleOptionChange(optIdx, { label_en: e.target.value })
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(optIdx)}
                        title={t('recruitment.admin.delete_field')}
                        className="p-2 rounded-lg text-brand-500 hover:text-brand-700 hover:bg-brand-50 self-end sm:self-center transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Optional Helper Placeholder Section */}
          {supportsPlaceholder && (
            <div>
              <button
                type="button"
                onClick={() => setShowPlaceholders((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-brand-800 transition-colors cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{t('recruitment.admin.placeholder_section_toggle')}</span>
                {showPlaceholders ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {showPlaceholders && (
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
                  <Input
                    dir="rtl"
                    label={t('recruitment.admin.field_placeholder_ar')}
                    placeholder={t('recruitment.admin.field_placeholder_ar_hint')}
                    value={field.placeholder_ar || ''}
                    onChange={(e) => onChange({ placeholder_ar: e.target.value })}
                  />
                  <Input
                    dir="ltr"
                    label={t('recruitment.admin.field_placeholder_en')}
                    placeholder={t('recruitment.admin.field_placeholder_en_hint')}
                    value={field.placeholder_en || ''}
                    onChange={(e) => onChange({ placeholder_en: e.target.value })}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
