import React, { useState } from 'react'
import { Upload, Info } from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Modal } from '../../../components/common/Modal'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Textarea } from '../../../components/common/Textarea'
import { Select } from '../../../components/common/Select'
import type { RecruitmentField, RecruitmentForm } from '../../../types/recruitment'

export interface RecruitmentFormPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  formConfig: RecruitmentForm
}

export const RecruitmentFormPreviewModal: React.FC<RecruitmentFormPreviewModalProps> = ({
  isOpen,
  onClose,
  formConfig,
}) => {
  const { t, language } = useLanguage()
  const [previewLang, setPreviewLang] = useState<'ar' | 'en'>(language === 'ar' ? 'ar' : 'en')
  const isPreviewAr = previewLang === 'ar'

  const renderPreviewField = (field: RecruitmentField) => {
    const label =
      (isPreviewAr ? field.label_ar : field.label_en)?.trim() ||
      (isPreviewAr ? field.label_en : field.label_ar)?.trim() ||
      t('recruitment.admin.untitled_question')
    const placeholder = (isPreviewAr ? field.placeholder_ar : field.placeholder_en) || ''

    switch (field.type) {
      case 'textarea':
        return (
          <Textarea
            key={field.id}
            rows={3}
            label={`${label}${field.required ? ' *' : ''}`}
            placeholder={placeholder}
            readOnly
          />
        )

      case 'select':
        return (
          <div key={field.id} className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <Select
              placeholder={
                placeholder || (isPreviewAr ? 'اختر إجابة...' : 'Select an option...')
              }
              options={(field.options || []).map((opt, idx) => ({
                value: opt.value || `opt_${idx}`,
                label:
                  (isPreviewAr ? opt.label_ar : opt.label_en) ||
                  (isPreviewAr ? opt.label_en : opt.label_ar) ||
                  `#${idx + 1}`,
              }))}
            />
          </div>
        )

      case 'radio':
        return (
          <div key={field.id} className="space-y-2">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(field.options || []).map((opt, idx) => (
                <label
                  key={`${opt.value}_${idx}`}
                  className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-white text-slate-700 cursor-pointer"
                >
                  <input
                    type="radio"
                    name={`preview_${field.id}`}
                    className="text-brand-800 focus:ring-brand-700"
                  />
                  <span className="text-sm">
                    {(isPreviewAr ? opt.label_ar : opt.label_en) ||
                      (isPreviewAr ? opt.label_en : opt.label_ar) ||
                      `#${idx + 1}`}
                  </span>
                </label>
              ))}
            </div>
          </div>
        )

      case 'checkbox':
        return (
          <label
            key={field.id}
            className="flex items-center gap-3 cursor-pointer select-none pt-1"
          >
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-slate-300 text-brand-800 focus:ring-brand-700"
            />
            <span className="text-sm text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </span>
          </label>
        )

      case 'file':
        return (
          <div key={field.id} className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700">
              {label}
              {field.required && <span className="text-brand-600 ms-1">*</span>}
            </label>
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500">
              <Upload className="w-4 h-4 text-brand-700 shrink-0" />
              <span>
                {isPreviewAr
                  ? 'اضغط هنا لرفع الملف (PDF, Word, صورة)'
                  : 'Click to upload file (PDF, Word, Image)'}
              </span>
            </div>
          </div>
        )

      default:
        return (
          <Input
            key={field.id}
            type={
              field.type === 'email'
                ? 'email'
                : field.type === 'phone'
                  ? 'tel'
                  : 'text'
            }
            label={`${label}${field.required ? ' *' : ''}`}
            placeholder={placeholder}
            readOnly
          />
        )
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="xl"
      title={t('recruitment.admin.preview_title')}
      subtitle={t('recruitment.admin.preview_subtitle')}
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          {t('recruitment.admin.preview_close')}
        </Button>
      }
    >
      <div className="space-y-5">
        {/* Language Toggle for Preview */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setPreviewLang('ar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isPreviewAr
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('recruitment.admin.preview_lang_ar')}
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isPreviewAr
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('recruitment.admin.preview_lang_en')}
            </button>
          </div>
        </div>

        {/* Simulated Applicant Form */}
        <div
          dir={isPreviewAr ? 'rtl' : 'ltr'}
          className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4"
        >
          <div className="border-b border-slate-200 pb-4">
            <h3 className="text-lg font-bold text-slate-900">
              {isPreviewAr ? formConfig.title_ar : formConfig.title_en}
            </h3>
            {(isPreviewAr ? formConfig.description_ar : formConfig.description_en) && (
              <p className="text-xs text-slate-600 mt-1">
                {isPreviewAr ? formConfig.description_ar : formConfig.description_en}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/80">
            <Info className="w-4 h-4 text-brand-700 shrink-0" />
            <span>{t('recruitment.admin.preview_basic_info_note')}</span>
          </div>

          {formConfig.fields.length === 0 ? (
            <p className="text-center text-xs text-slate-500 py-6">
              {t('recruitment.admin.empty_fields_title')}
            </p>
          ) : (
            <div className="space-y-4">
              {formConfig.fields.map((field) => renderPreviewField(field))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
