import React, { useState } from 'react'
import { Plus, Save, Eye, Sparkles } from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import { RecruitmentFieldCard } from './RecruitmentFieldCard'
import { RecruitmentFormPreviewModal } from './RecruitmentFormPreviewModal'
import type { RecruitmentField, RecruitmentForm } from '../../../types/recruitment'

export interface RecruitmentFormBuilderProps {
  formConfig: RecruitmentForm
  saving: boolean
  onChange: (updated: RecruitmentForm) => void
  onExpandField?: (fieldId: string) => void
}

export function validateRecruitmentFields(
  fields: RecruitmentField[],
  t: (key: string, params?: Record<string, string | number>) => string
): { valid: boolean; errorMessage?: string; fieldId?: string } {
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i]
    if (!f) continue
    if (f.type === 'select' || f.type === 'radio') {
      const opts = f.options || []
      if (opts.length === 0) {
        return {
          valid: false,
          errorMessage: t('recruitment.admin.validation_empty_options', { num: i + 1 }),
          fieldId: f.id,
        }
      }
      const hasEmptyText = opts.some((o) => !o.label_ar.trim() || !o.label_en.trim())
      if (hasEmptyText) {
        return {
          valid: false,
          errorMessage: t('recruitment.admin.validation_empty_option_text', { num: i + 1 }),
          fieldId: f.id,
        }
      }
    }
  }
  return { valid: true }
}

export const RecruitmentFormBuilder: React.FC<RecruitmentFormBuilderProps> = ({
  formConfig,
  saving,
  onChange,
}) => {
  const { t } = useLanguage()
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({})
  const [previewOpen, setPreviewOpen] = useState(false)

  const syncOrder = (fields: RecruitmentField[]): RecruitmentField[] =>
    fields.map((f, idx) => ({ ...f, order: idx + 1 }))

  const handleAddField = () => {
    const nextIdx = formConfig.fields.length + 1
    const newId = `fld_${Date.now()}`
    const newField: RecruitmentField = {
      id: newId,
      key: `question_${Date.now().toString(36)}`,
      type: 'text',
      label_ar: '',
      label_en: '',
      placeholder_ar: '',
      placeholder_en: '',
      required: false,
      options: [],
      order: nextIdx,
    }
    onChange({
      ...formConfig,
      fields: [...formConfig.fields, newField],
    })
  }

  const handleFieldChange = (idx: number, patch: Partial<RecruitmentField>) => {
    const updatedFields = formConfig.fields.map((f, i) =>
      i === idx ? { ...f, ...patch } : f
    )
    onChange({ ...formConfig, fields: updatedFields })
  }

  const handleMoveField = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction
    if (targetIdx < 0 || targetIdx >= formConfig.fields.length) return
    const next = [...formConfig.fields]
    const [moved] = next.splice(idx, 1)
    if (!moved) return
    next.splice(targetIdx, 0, moved)
    onChange({ ...formConfig, fields: syncOrder(next) })
  }

  const handleDuplicateField = (idx: number) => {
    const source = formConfig.fields[idx]
    if (!source) return
    const copy: RecruitmentField = {
      ...source,
      id: `fld_${Date.now()}`,
      key: `${source.key}_copy_${Date.now().toString(36).slice(-4)}`,
      label_ar: source.label_ar ? `${source.label_ar} (نسخة)` : '',
      label_en: source.label_en ? `${source.label_en} (Copy)` : '',
      options: source.options ? source.options.map((o) => ({ ...o })) : [],
    }
    const next = [...formConfig.fields]
    next.splice(idx + 1, 0, copy)
    onChange({ ...formConfig, fields: syncOrder(next) })
  }

  const handleRemoveField = (idx: number) => {
    const next = formConfig.fields.filter((_, i) => i !== idx)
    onChange({ ...formConfig, fields: syncOrder(next) })
  }

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {t('recruitment.admin.fields_title')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t('recruitment.admin.fields_subtitle')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="w-4 h-4 me-1.5" />
                <span>{t('recruitment.admin.preview_form')}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddField}
              >
                <Plus className="w-4 h-4 me-1.5" />
                <span>{t('recruitment.admin.add_field')}</span>
              </Button>
            </div>
          </div>

          {/* Fields List or Empty State */}
          {formConfig.fields.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-brand-100 text-brand-800 flex items-center justify-center mx-auto">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">
                {t('recruitment.admin.empty_fields_title')}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {t('recruitment.admin.empty_fields_desc')}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddField}
              >
                <Plus className="w-4 h-4 me-1.5" />
                <span>{t('recruitment.admin.add_field')}</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {formConfig.fields.map((field, idx) => (
                <RecruitmentFieldCard
                  key={field.id}
                  field={field}
                  index={idx}
                  total={formConfig.fields.length}
                  isCollapsed={Boolean(collapsedIds[field.id])}
                  onToggleCollapse={() => toggleCollapse(field.id)}
                  onChange={(patch) => handleFieldChange(idx, patch)}
                  onMoveUp={() => handleMoveField(idx, -1)}
                  onMoveDown={() => handleMoveField(idx, 1)}
                  onDuplicate={() => handleDuplicateField(idx)}
                  onRemove={() => handleRemoveField(idx)}
                />
              ))}
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            {formConfig.fields.length > 0 ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddField}
              >
                <Plus className="w-4 h-4 me-1.5" />
                <span>{t('recruitment.admin.add_field')}</span>
              </Button>
            ) : (
              <span />
            )}

            <Button type="submit" variant="primary" disabled={saving}>
              <Save className="w-4 h-4 me-1.5" />
              <span>{t('recruitment.admin.save_form')}</span>
            </Button>
          </div>
      </div>

      <RecruitmentFormPreviewModal
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        formConfig={formConfig}
      />
    </>
  )
}
