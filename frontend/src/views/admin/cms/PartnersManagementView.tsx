import React, { useEffect, useState } from 'react'
import {
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { DataTable, type Column } from '../../../components/common/DataTable'
import { Button } from '../../../components/common/Button'
import { Modal } from '../../../components/common/Modal'
import { Input } from '../../../components/common/Input'
import { Switch } from '../../../components/common/Switch'
import { cmsService } from '../../../api/cms'
import type { Partner } from '../../../types/cms'

export const PartnersManagementView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [partners, setPartners] = useState<Partner[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null)
  const [saving, setSaving] = useState<boolean>(false)

  // Form state
  const [formData, setFormData] = useState<Partial<Partner>>({
    name_ar: '',
    name_en: '',
    logo_url: '',
    website_url: '',
    display_order: 1,
    is_active: true,
  })

  const loadPartners = async () => {
    setLoading(true)
    try {
      const data = await cmsService.getAdminPartners()
      setPartners(data)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load partners')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPartners()
  }, [])

  const handleOpenAdd = () => {
    setEditingPartner(null)
    setFormData({
      name_ar: '',
      name_en: '',
      logo_url: '',
      website_url: '',
      display_order: partners.length + 1,
      is_active: true,
    })
    setModalOpen(true)
  }

  const handleOpenEdit = (partner: Partner) => {
    setEditingPartner(partner)
    setFormData({
      name_ar: partner.name_ar,
      name_en: partner.name_en,
      logo_url: partner.logo_url,
      website_url: partner.website_url || '',
      display_order: partner.display_order,
      is_active: partner.is_active,
    })
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (editingPartner) {
        await cmsService.updatePartner(editingPartner.id, formData)
        toast.success(isRtl ? 'تم تحديث بيانات الشريك بنجاح' : 'Partner updated successfully')
      } else {
        await cmsService.createPartner(formData)
        toast.success(isRtl ? 'تم إضافة الشريك الجديد بنجاح' : 'Partner created successfully')
      }
      setModalOpen(false)
      loadPartners()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save partner')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (partner: Partner) => {
    try {
      await cmsService.updatePartner(partner.id, { is_active: !partner.is_active })
      setPartners((prev) =>
        prev.map((p) => (p.id === partner.id ? { ...p, is_active: !p.is_active } : p))
      )
      toast.success(isRtl ? 'تم تحديث حالة الشريك' : 'Partner status updated')
    } catch (err: any) {
      toast.error(err.message || 'Failed to update partner status')
    }
  }

  const handleDelete = async (partner: Partner) => {
    if (!window.confirm(t('cms.admin.confirm_delete_partner'))) return

    try {
      await cmsService.deletePartner(partner.id)
      setPartners((prev) => prev.filter((p) => p.id !== partner.id))
      toast.success(isRtl ? 'تم حذف الشريك بنجاح' : 'Partner deleted successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete partner')
    }
  }

  const columns: Column<Partner>[] = [
    {
      key: 'logo',
      header: 'الشعار / Logo',
      render: (item) => (
        <div className="w-16 h-10 bg-slate-50 border border-slate-100 rounded-lg p-1 flex items-center justify-center">
          {item.logo_url ? (
            <img src={item.logo_url} alt={item.name_ar} className="max-h-full max-w-full object-contain" />
          ) : (
            <ImageIcon className="w-4 h-4 text-slate-300" />
          )}
        </div>
      ),
    },
    {
      key: 'name_ar',
      header: t('cms.admin.partner_name_ar'),
      render: (item) => <span className="font-bold text-slate-900">{item.name_ar}</span>,
    },
    {
      key: 'name_en',
      header: t('cms.admin.partner_name_en'),
      render: (item) => <span className="text-slate-600 font-medium">{item.name_en}</span>,
    },
    {
      key: 'website',
      header: t('cms.admin.partner_website'),
      render: (item) =>
        item.website_url ? (
          <a
            href={item.website_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary-600 hover:underline"
          >
            <span>زيارة الرابط</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      key: 'display_order',
      header: t('cms.admin.partner_order'),
      render: (item) => (
        <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold text-[11px]">
          #{item.display_order}
        </span>
      ),
    },
    {
      key: 'is_active',
      header: t('cms.admin.partner_active'),
      render: (item) => (
        <Switch
          checked={item.is_active}
          onChange={() => handleToggleActive(item)}
        />
      ),
    },
    {
      key: 'actions',
      header: t('states.actions'),
      render: (item) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg"
            onClick={() => handleOpenEdit(item)}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="p-1.5 h-auto rounded-lg text-rose-600 hover:bg-rose-50 hover:border-rose-200"
            onClick={() => handleDelete(item)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900">{t('cms.admin.partners_title')}</h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-1">{t('cms.admin.partners_subtitle')}</p>
        </div>

        <Button
          onClick={handleOpenAdd}
          variant="primary"
          className="rounded-xl px-5 shadow-md shadow-primary-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>{t('cms.admin.add_partner')}</span>
        </Button>
      </div>

      {/* Table */}
      <DataTable
        data={partners}
        columns={columns}
        isLoading={loading}
        emptyMessage={isRtl ? 'لم يتم إضافة أي شركاء بعد' : 'No partners added yet'}
        emptySubtitle={isRtl ? 'اضغط على زر إضافة شريك جديد لإدراج شريك أو راعٍ.' : 'Click Add New Partner to insert sponsors or partners.'}
        keyExtractor={(item) => item.id}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingPartner ? t('cms.admin.edit_partner') : t('cms.admin.add_partner')}
        subtitle={isRtl ? 'أدخل تفاصيل الشريك باللغتين العربية والإنجليزية' : 'Enter partner details in Arabic and English'}
      >
        <form onSubmit={handleSave} className="space-y-4 pt-2">
          <Input
            label={t('cms.admin.partner_name_ar')}
            value={formData.name_ar || ''}
            onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
            placeholder="مثال: أكاديمية الريادة والإبداع"
            required
          />

          <Input
            label={t('cms.admin.partner_name_en')}
            dir="ltr"
            value={formData.name_en || ''}
            onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
            placeholder="e.g. Leadership & Innovation Academy"
            required
          />

          <Input
            label={t('cms.admin.partner_logo')}
            dir="ltr"
            value={formData.logo_url || ''}
            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
            placeholder="https://example.com/logo.png"
            required
          />

          <Input
            label={t('cms.admin.partner_website')}
            dir="ltr"
            value={formData.website_url || ''}
            onChange={(e) => setFormData({ ...formData, website_url: e.target.value })}
            placeholder="https://example.com"
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label={t('cms.admin.partner_order')}
              type="number"
              min={1}
              value={formData.display_order?.toString() || '1'}
              onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 1 })}
            />

            <div className="flex flex-col justify-center pt-5">
              <Switch
                label={t('cms.admin.partner_active')}
                checked={formData.is_active || false}
                onChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {t('states.cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              isLoading={saving}
            >
              {t('states.save')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
