import React, { useEffect, useState } from 'react'
import {
  Save,
  Sparkles,
  BarChart3,
  Compass,
  Phone,
  Share2,
  Calendar,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { Input } from '../../../components/common/Input'
import { Textarea } from '../../../components/common/Textarea'
import { Button } from '../../../components/common/Button'
import { Tabs } from '../../../components/common/Tabs'
import { Switch } from '../../../components/common/Switch'
import { Badge } from '../../../components/common/Badge'
import { Skeleton } from '../../../components/common/Skeleton'
import { cmsService } from '../../../api/cms'
import type { AdminCmsSettingsResponse, SiteSetting } from '../../../types/cms'
import { HeroSlidesManager } from './HeroSlidesManager'

export const CmsSettingsView: React.FC = () => {
  const { t } = useLanguage()
  const toast = useToast()

  const [loading, setLoading] = useState<boolean>(true)
  const [saving, setSaving] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<string>('hero')

  const [formState, setFormState] = useState<Record<string, any>>({})
  const [togglingFeaturedCard, setTogglingFeaturedCard] = useState<boolean>(false)

  const isFeaturedCardVisible = (() => {
    const val = formState.hero_show_featured_event
    if (val === undefined || val === null) return true
    if (typeof val === 'boolean') return val
    if (typeof val === 'object') {
      const inner = val.ar ?? val.en
      return inner === undefined ? true : Boolean(inner)
    }
    return Boolean(val)
  })()

  const handleToggleFeaturedCard = async (checked: boolean) => {
    const nextValue = { ar: checked, en: checked }
    setFormState((prev) => ({
      ...prev,
      hero_show_featured_event: nextValue,
    }))
    setTogglingFeaturedCard(true)
    try {
      await cmsService.updateAdminSettings({
        hero_show_featured_event: nextValue,
      })
      toast.success(
        checked
          ? t('cms.admin.hero_featured_card_shown_toast')
          : t('cms.admin.hero_featured_card_hidden_toast')
      )
    } catch (err: any) {
      setFormState((prev) => ({
        ...prev,
        hero_show_featured_event: { ar: !checked, en: !checked },
      }))
      toast.error(err.message || 'Failed to update visibility')
    } finally {
      setTogglingFeaturedCard(false)
    }
  }

  const loadSettings = async () => {
    setLoading(true)
    try {
      const data: AdminCmsSettingsResponse = await cmsService.getAdminSettings()
      const initialMap: Record<string, any> = {}

      data.raw.forEach((item: SiteSetting) => {
        initialMap[item.key] = item.value
      })

      setFormState(initialMap)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  const handleTextChange = (key: string, lang: 'ar' | 'en', text: string) => {
    setFormState((prev) => ({
      ...prev,
      [key]: {
        ...(typeof prev[key] === 'object' && prev[key] !== null ? prev[key] : { ar: '', en: '' }),
        [lang]: text,
      },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await cmsService.updateAdminSettings(formState)
      toast.success(t('cms.admin.save_success'))
    } catch (err: any) {
      toast.error(err.message || 'Failed to update settings')
    } finally {
      setSaving(false)
    }
  }

  const tabItems = [
    { id: 'hero', label: t('cms.admin.tab_hero'), icon: <Sparkles className="w-4 h-4" /> },
    { id: 'stats', label: t('cms.admin.tab_stats'), icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'about', label: t('cms.admin.tab_about'), icon: <Compass className="w-4 h-4" /> },
    { id: 'contact', label: t('cms.admin.tab_contact'), icon: <Phone className="w-4 h-4" /> },
    { id: 'social', label: t('cms.admin.tab_social'), icon: <Share2 className="w-4 h-4" /> },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{t('cms.admin.settings_title')}</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{t('cms.admin.settings_subtitle')}</p>
        </div>

        <Button
          onClick={handleSave}
          variant="primary"
          isLoading={saving}
          className="rounded-xl px-6 shadow-md shadow-brand-500/20"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? t('cms.admin.saving') : t('cms.admin.save_settings')}</span>
        </Button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
        <Tabs tabs={tabItems} activeTab={activeTab} onChange={setActiveTab} />
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-xs space-y-6">

        {activeTab === 'hero' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {t('cms.admin.tab_hero')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="شارة البانر العلوي (عربي)"
                value={formState.hero_badge?.ar || ''}
                onChange={(e) => handleTextChange('hero_badge', 'ar', e.target.value)}
              />
              <Input
                label="Hero Badge (English)"
                dir="ltr"
                value={formState.hero_badge?.en || ''}
                onChange={(e) => handleTextChange('hero_badge', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="العنوان الرئيسي الأكبر (عربي)"
                value={formState.hero_title?.ar || ''}
                onChange={(e) => handleTextChange('hero_title', 'ar', e.target.value)}
              />
              <Input
                label="Main Hero Title (English)"
                dir="ltr"
                value={formState.hero_title?.en || ''}
                onChange={(e) => handleTextChange('hero_title', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                label="الوصف التعريفي للبانر (عربي)"
                rows={3}
                value={formState.hero_subtitle?.ar || ''}
                onChange={(e) => handleTextChange('hero_subtitle', 'ar', e.target.value)}
              />
              <Textarea
                label="Hero Subtitle (English)"
                rows={3}
                dir="ltr"
                value={formState.hero_subtitle?.en || ''}
                onChange={(e) => handleTextChange('hero_subtitle', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="نص زر الفعاليات (عربي)"
                value={formState.hero_cta_primary_text?.ar || ''}
                onChange={(e) => handleTextChange('hero_cta_primary_text', 'ar', e.target.value)}
              />
              <Input
                label="Primary Button Text (English)"
                dir="ltr"
                value={formState.hero_cta_primary_text?.en || ''}
                onChange={(e) => handleTextChange('hero_cta_primary_text', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="نص زر التبرع (عربي)"
                value={formState.hero_cta_secondary_text?.ar || ''}
                onChange={(e) => handleTextChange('hero_cta_secondary_text', 'ar', e.target.value)}
              />
              <Input
                label="Secondary Button Text (English)"
                dir="ltr"
                value={formState.hero_cta_secondary_text?.en || ''}
                onChange={(e) => handleTextChange('hero_cta_secondary_text', 'en', e.target.value)}
              />
            </div>

            {/* Featured Upcoming Event Spotlight Card Control */}
            <div className="pt-6 border-t border-slate-100">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">
                          {t('cms.admin.hero_featured_card_title')}
                        </h4>
                        <Badge variant={isFeaturedCardVisible ? 'success' : 'neutral'}>
                          {isFeaturedCardVisible
                            ? t('cms.admin.hero_featured_card_status_visible')
                            : t('cms.admin.hero_featured_card_status_hidden')}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {t('cms.admin.hero_featured_card_subtitle')}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <Switch
                      checked={isFeaturedCardVisible}
                      disabled={togglingFeaturedCard}
                      onChange={handleToggleFeaturedCard}
                      label={t('cms.admin.hero_featured_card_toggle')}
                    />
                  </div>
                </div>

                {isFeaturedCardVisible && (
                  <div className="pt-4 border-t border-slate-200/70 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label={t('cms.admin.hero_featured_badge_ar')}
                        value={formState.hero_featured_event_badge?.ar || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_badge', 'ar', e.target.value)
                        }
                      />
                      <Input
                        label={t('cms.admin.hero_featured_badge_en')}
                        dir="ltr"
                        value={formState.hero_featured_event_badge?.en || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_badge', 'en', e.target.value)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label={t('cms.admin.hero_featured_title_ar')}
                        value={formState.hero_featured_event_title?.ar || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_title', 'ar', e.target.value)
                        }
                      />
                      <Input
                        label={t('cms.admin.hero_featured_title_en')}
                        dir="ltr"
                        value={formState.hero_featured_event_title?.en || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_title', 'en', e.target.value)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Textarea
                        label={t('cms.admin.hero_featured_desc_ar')}
                        rows={2}
                        value={formState.hero_featured_event_desc?.ar || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_desc', 'ar', e.target.value)
                        }
                      />
                      <Textarea
                        label={t('cms.admin.hero_featured_desc_en')}
                        rows={2}
                        dir="ltr"
                        value={formState.hero_featured_event_desc?.en || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_desc', 'en', e.target.value)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label={t('cms.admin.hero_featured_cta_ar')}
                        value={formState.hero_featured_event_cta_text?.ar || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_cta_text', 'ar', e.target.value)
                        }
                      />
                      <Input
                        label={t('cms.admin.hero_featured_cta_en')}
                        dir="ltr"
                        value={formState.hero_featured_event_cta_text?.en || ''}
                        onChange={(e) =>
                          handleTextChange('hero_featured_event_cta_text', 'en', e.target.value)
                        }
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input
                        label={t('cms.admin.hero_featured_year')}
                        dir="ltr"
                        value={formState.hero_featured_event_year?.ar || ''}
                        onChange={(e) => {
                          handleTextChange('hero_featured_event_year', 'ar', e.target.value)
                          handleTextChange('hero_featured_event_year', 'en', e.target.value)
                        }}
                      />
                      <Input
                        label={t('cms.admin.hero_featured_cta_url')}
                        dir="ltr"
                        placeholder="/events"
                        value={formState.hero_featured_event_cta_url?.ar || ''}
                        onChange={(e) => {
                          handleTextChange('hero_featured_event_cta_url', 'ar', e.target.value)
                          handleTextChange('hero_featured_event_cta_url', 'en', e.target.value)
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <HeroSlidesManager />
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {t('cms.admin.tab_stats')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="عدد الفعاليات (عربي)"
                value={formState.events_count?.ar || ''}
                onChange={(e) => handleTextChange('events_count', 'ar', e.target.value)}
              />
              <Input
                label="Events Count (English)"
                dir="ltr"
                value={formState.events_count?.en || ''}
                onChange={(e) => handleTextChange('events_count', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="عدد الحاضرات (عربي)"
                value={formState.attendees_count?.ar || ''}
                onChange={(e) => handleTextChange('attendees_count', 'ar', e.target.value)}
              />
              <Input
                label="Attendees Count (English)"
                dir="ltr"
                value={formState.attendees_count?.en || ''}
                onChange={(e) => handleTextChange('attendees_count', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="نسبة الرضا (عربي)"
                value={formState.satisfaction_rate?.ar || ''}
                onChange={(e) => handleTextChange('satisfaction_rate', 'ar', e.target.value)}
              />
              <Input
                label="Satisfaction Rate (English)"
                dir="ltr"
                value={formState.satisfaction_rate?.en || ''}
                onChange={(e) => handleTextChange('satisfaction_rate', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="عدد المتطوعات (عربي)"
                value={formState.volunteers_count?.ar || ''}
                onChange={(e) => handleTextChange('volunteers_count', 'ar', e.target.value)}
              />
              <Input
                label="Volunteers Count (English)"
                dir="ltr"
                value={formState.volunteers_count?.en || ''}
                onChange={(e) => handleTextChange('volunteers_count', 'en', e.target.value)}
              />
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {t('cms.admin.tab_about')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="الشعار اللفظي للمؤسسة (عربي)"
                value={formState.tagline?.ar || ''}
                onChange={(e) => handleTextChange('tagline', 'ar', e.target.value)}
              />
              <Input
                label="Tagline (English)"
                dir="ltr"
                value={formState.tagline?.en || ''}
                onChange={(e) => handleTextChange('tagline', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                label="الموجز التعريفي (عربي)"
                rows={3}
                value={formState.summary?.ar || ''}
                onChange={(e) => handleTextChange('summary', 'ar', e.target.value)}
              />
              <Textarea
                label="Summary (English)"
                rows={3}
                dir="ltr"
                value={formState.summary?.en || ''}
                onChange={(e) => handleTextChange('summary', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                label="الرؤية (Vision - عربي)"
                rows={3}
                value={formState.vision?.ar || ''}
                onChange={(e) => handleTextChange('vision', 'ar', e.target.value)}
              />
              <Textarea
                label="Vision (English)"
                rows={3}
                dir="ltr"
                value={formState.vision?.en || ''}
                onChange={(e) => handleTextChange('vision', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Textarea
                label="الرسالة (Mission - عربي)"
                rows={3}
                value={formState.mission?.ar || ''}
                onChange={(e) => handleTextChange('mission', 'ar', e.target.value)}
              />
              <Textarea
                label="Mission (English)"
                rows={3}
                dir="ltr"
                value={formState.mission?.en || ''}
                onChange={(e) => handleTextChange('mission', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="القيم الجوهرية (عربي)"
                value={formState.values?.ar || ''}
                onChange={(e) => handleTextChange('values', 'ar', e.target.value)}
              />
              <Input
                label="Core Values (English)"
                dir="ltr"
                value={formState.values?.en || ''}
                onChange={(e) => handleTextChange('values', 'en', e.target.value)}
              />
            </div>
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {t('cms.admin.tab_contact')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="البريد الإلكتروني الرسمي"
                type="email"
                value={formState.email?.ar || ''}
                onChange={(e) => {
                  handleTextChange('email', 'ar', e.target.value)
                  handleTextChange('email', 'en', e.target.value)
                }}
              />
              <Input
                label="رقم الهاتف والتواصل"
                dir="ltr"
                value={formState.phone?.ar || ''}
                onChange={(e) => {
                  handleTextChange('phone', 'ar', e.target.value)
                  handleTextChange('phone', 'en', e.target.value)
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="العنوان والمقر (عربي)"
                value={formState.location?.ar || ''}
                onChange={(e) => handleTextChange('location', 'ar', e.target.value)}
              />
              <Input
                label="Location & Address (English)"
                dir="ltr"
                value={formState.location?.en || ''}
                onChange={(e) => handleTextChange('location', 'en', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="ساعات العمل (عربي)"
                value={formState.working_hours?.ar || ''}
                onChange={(e) => handleTextChange('working_hours', 'ar', e.target.value)}
              />
              <Input
                label="Working Hours (English)"
                dir="ltr"
                value={formState.working_hours?.en || ''}
                onChange={(e) => handleTextChange('working_hours', 'en', e.target.value)}
              />
            </div>
          </div>
        )}

        {activeTab === 'social' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              {t('cms.admin.tab_social')}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Instagram URL"
                dir="ltr"
                value={formState.instagram?.ar || ''}
                onChange={(e) => {
                  handleTextChange('instagram', 'ar', e.target.value)
                  handleTextChange('instagram', 'en', e.target.value)
                }}
              />
              <Input
                label="Twitter / X URL"
                dir="ltr"
                value={formState.twitter?.ar || ''}
                onChange={(e) => {
                  handleTextChange('twitter', 'ar', e.target.value)
                  handleTextChange('twitter', 'en', e.target.value)
                }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="LinkedIn URL"
                dir="ltr"
                value={formState.linkedin?.ar || ''}
                onChange={(e) => {
                  handleTextChange('linkedin', 'ar', e.target.value)
                  handleTextChange('linkedin', 'en', e.target.value)
                }}
              />
              <Input
                label="YouTube URL"
                dir="ltr"
                value={formState.youtube?.ar || ''}
                onChange={(e) => {
                  handleTextChange('youtube', 'ar', e.target.value)
                  handleTextChange('youtube', 'en', e.target.value)
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
