import React, { useEffect, useState } from 'react'
import {
  Plus,
  Trash2,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Shuffle,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Modal } from '../../../components/common/Modal'
import { Switch } from '../../../components/common/Switch'
import { Badge } from '../../../components/common/Badge'
import { Skeleton } from '../../../components/common/Skeleton'
import { ImageSourceInput } from '../../../components/common/ImageSourceInput'
import { cmsService } from '../../../api/cms'
import type { HeroSlide } from '../../../types/cms'

interface SlideFormState {
  image_url: string
  caption_ar: string
  caption_en: string
  display_order: number
  is_active: boolean
}

const emptyForm: SlideFormState = {
  image_url: '',
  caption_ar: '',
  caption_en: '',
  display_order: 1,
  is_active: true,
}

export const HeroSlidesManager: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()

  const [slides, setSlides] = useState<HeroSlide[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [saving, setSaving] = useState<boolean>(false)
  const [editingSlide, setEditingSlide] = useState<HeroSlide | null>(null)
  const [form, setForm] = useState<SlideFormState>(emptyForm)
  const [togglingId, setTogglingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const loadSlides = async () => {
    setLoading(true)
    try {
      const data = await cmsService.getAdminHeroSlides()
      setSlides(data)
    } catch (err: any) {
      toast.error(err.message || t('cms.admin.hero_slides_load_error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSlides()
  }, [])

  const openCreateModal = () => {
    setEditingSlide(null)
    setForm({
      ...emptyForm,
      display_order: slides.length + 1,
    })
    setModalOpen(true)
  }

  const openEditModal = (slide: HeroSlide) => {
    setEditingSlide(slide)
    setForm({
      image_url: slide.raw_image_url || slide.image_url,
      caption_ar: slide.caption_ar || '',
      caption_en: slide.caption_en || '',
      display_order: slide.display_order ?? 1,
      is_active: slide.is_active,
    })
    setModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.image_url.trim()) {
      toast.error(t('cms.admin.hero_slides_image_required'))
      return
    }

    setSaving(true)
    try {
      const payload = {
        image_url: form.image_url.trim(),
        caption_ar: form.caption_ar.trim() || null,
        caption_en: form.caption_en.trim() || null,
        display_order: Number(form.display_order) || 1,
        is_active: form.is_active,
      }

      if (editingSlide) {
        const updated = await cmsService.updateHeroSlide(editingSlide.id, payload)
        setSlides((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
        toast.success(t('cms.admin.hero_slides_updated'))
      } else {
        const created = await cmsService.createHeroSlide(payload)
        setSlides((prev) => [...prev, created])
        toast.success(t('cms.admin.hero_slides_created'))
      }

      setModalOpen(false)
    } catch (err: any) {
      toast.error(err.message || t('cms.admin.hero_slides_save_error'))
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (slide: HeroSlide) => {
    setTogglingId(slide.id)
    try {
      const updated = await cmsService.updateHeroSlide(slide.id, {
        is_active: !slide.is_active,
      })
      setSlides((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
      toast.success(t('cms.admin.hero_slides_updated'))
    } catch (err: any) {
      toast.error(err.message || t('cms.admin.hero_slides_save_error'))
    } finally {
      setTogglingId(null)
    }
  }

  const handleDelete = async (slide: HeroSlide) => {
    if (!window.confirm(t('cms.admin.hero_slides_confirm_delete'))) {
      return
    }

    setDeletingId(slide.id)
    try {
      await cmsService.deleteHeroSlide(slide.id)
      setSlides((prev) => prev.filter((s) => s.id !== slide.id))
      toast.success(t('cms.admin.hero_slides_deleted'))
    } catch (err: any) {
      toast.error(err.message || t('cms.admin.hero_slides_delete_error'))
    } finally {
      setDeletingId(null)
    }
  }

  const activeCount = slides.filter((s) => s.is_active).length

  return (
    <div className="pt-6 border-t border-slate-100 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h4 className="text-base font-bold text-slate-900">
              {t('cms.admin.hero_slides_title')}
            </h4>
            <Badge variant="info">
              {activeCount} / {slides.length}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Shuffle className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span>{t('cms.admin.hero_slides_subtitle')}</span>
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={openCreateModal}
          className="rounded-xl shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{t('cms.admin.hero_slides_add')}</span>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : slides.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
            <ImageIcon className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            {t('cms.admin.hero_slides_empty')}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            <span>{t('cms.admin.hero_slides_add')}</span>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className={`group rounded-2xl border overflow-hidden bg-white transition-all ${
                slide.is_active
                  ? 'border-slate-200/90 shadow-xs hover:shadow-md'
                  : 'border-slate-200/60 opacity-70'
              }`}
            >
              <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                <img
                  src={slide.image_url}
                  alt={slide.caption || 'Hero slide'}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-2.5 start-2.5">
                  <Badge variant={slide.is_active ? 'success' : 'neutral'}>
                    {slide.is_active
                      ? t('cms.admin.hero_slides_active')
                      : t('cms.admin.hero_slides_hidden')}
                  </Badge>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs text-slate-600 line-clamp-2 min-h-[2rem]">
                  {(language === 'ar' ? slide.caption_ar : slide.caption_en) ||
                    slide.caption ||
                    t('cms.admin.hero_slides_no_caption')}
                </p>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={togglingId === slide.id}
                    onClick={() => handleToggleActive(slide)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-700 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {slide.is_active ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>{t('cms.admin.hero_slides_hide')}</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t('cms.admin.hero_slides_show')}</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(slide)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-brand-700 hover:bg-brand-50 transition-colors cursor-pointer"
                      title={t('cms.admin.hero_slides_edit')}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === slide.id}
                      onClick={() => handleDelete(slide)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                      title={t('cms.admin.hero_slides_delete')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingSlide
            ? t('cms.admin.hero_slides_edit_title')
            : t('cms.admin.hero_slides_add_title')
        }
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <ImageSourceInput
            label={t('cms.admin.hero_slides_image_label')}
            value={form.image_url}
            onChange={(url) => setForm((prev) => ({ ...prev, image_url: url }))}
            onUploadFile={(file) => cmsService.uploadHeroSlideImage(file)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label={t('cms.admin.hero_slides_caption_ar')}
              value={form.caption_ar}
              onChange={(e) => setForm((prev) => ({ ...prev, caption_ar: e.target.value }))}
              placeholder={t('cms.admin.hero_slides_caption_ar_placeholder')}
            />
            <Input
              label={t('cms.admin.hero_slides_caption_en')}
              dir="ltr"
              value={form.caption_en}
              onChange={(e) => setForm((prev) => ({ ...prev, caption_en: e.target.value }))}
              placeholder={t('cms.admin.hero_slides_caption_en_placeholder')}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
            <Switch
              checked={form.is_active}
              onChange={(checked) => setForm((prev) => ({ ...prev, is_active: checked }))}
              label={t('cms.admin.hero_slides_active_switch')}
            />

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
                className="rounded-xl"
              >
                {t('common.cancel')}
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={saving}
                className="rounded-xl"
              >
                {editingSlide ? t('cms.admin.save_settings') : t('cms.admin.hero_slides_add')}
              </Button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
