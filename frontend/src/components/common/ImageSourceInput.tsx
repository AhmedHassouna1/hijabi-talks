import React, { useRef, useState } from 'react'
import { Upload, Link2, Loader2, Image as ImageIcon, X } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { useToast } from './Toast'
import { Input } from './Input'

interface ImageSourceInputProps {
  label?: string
  value: string
  onChange: (url: string) => void
  onUploadFile: (file: File) => Promise<string>
  required?: boolean
  placeholder?: string
  showPreview?: boolean
}

export const ImageSourceInput: React.FC<ImageSourceInputProps> = ({
  label,
  value,
  onChange,
  onUploadFile,
  required = false,
  placeholder = 'https://...',
  showPreview = true,
}) => {
  const { t } = useLanguage()
  const toast = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [mode, setMode] = useState<'upload' | 'url'>('upload')
  const [uploading, setUploading] = useState(false)
  const [previewError, setPreviewError] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setPreviewError(false)
    try {
      const url = await onUploadFile(file)
      onChange(url)
      toast.success(t('events.admin.upload_success'))
    } catch (err: any) {
      toast.error(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {label && (
          <label className="block text-xs font-bold text-slate-700">
            {label} {required && <span className="text-brand-600">*</span>}
          </label>
        )}

        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'upload'
                ? 'bg-white text-brand-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t('events.admin.media_source_upload')}</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('url')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === 'url'
                ? 'bg-white text-brand-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>{t('events.admin.media_source_url')}</span>
          </button>
        </div>
      </div>

      {mode === 'upload' ? (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`relative flex flex-col items-center justify-center gap-2 p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
            uploading
              ? 'border-brand-300 bg-brand-50/40'
              : 'border-slate-200 bg-slate-50/70 hover:border-brand-300 hover:bg-brand-50/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="hidden"
          />

          {uploading ? (
            <>
              <Loader2 className="w-7 h-7 text-brand-600 animate-spin" />
              <span className="text-xs font-bold text-brand-700">{t('events.admin.uploading')}</span>
            </>
          ) : (
            <>
              <div className="w-10 h-10 rounded-xl bg-brand-100/80 text-brand-700 flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-700">
                {t('events.admin.upload_click_or_drop')}
              </span>
              <span className="text-[11px] text-slate-400">{t('events.admin.upload_hint')}</span>
            </>
          )}
        </div>
      ) : (
        <Input
          dir="ltr"
          value={value}
          onChange={(e) => {
            setPreviewError(false)
            onChange(e.target.value)
          }}
          placeholder={placeholder}
          required={required}
        />
      )}

      {showPreview && value && (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-44 group">
          {!previewError ? (
            <img
              src={value}
              alt={t('events.admin.preview')}
              onError={() => setPreviewError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5 text-xs">
              <ImageIcon className="w-6 h-6" />
              <span dir="ltr" className="max-w-xs truncate px-4">{value}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => onChange('')}
            title="Clear"
            className="absolute top-2 end-2 p-1.5 rounded-lg bg-slate-900/70 text-white hover:bg-brand-600 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
