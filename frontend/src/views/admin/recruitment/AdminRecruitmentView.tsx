import React, { useCallback, useEffect, useState } from 'react'
import {
  UserPlus,
  Search,
  Eye,
  Check,
  X,
  Lock,
  Unlock,
  FileText,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Select } from '../../../components/common/Select'
import { recruitmentService } from '../../../api/recruitment'
import type {
  ApplicationStatus,
  RecruitmentApplication,
  RecruitmentForm,
  RecruitmentStats,
} from '../../../types/recruitment'
import {
  RecruitmentFormBuilder,
  validateRecruitmentFields,
} from './RecruitmentFormBuilder'
import { Badge } from '../../../components/common/Badge'
import { Button } from '../../../components/common/Button'
import { Input } from '../../../components/common/Input'
import { Textarea } from '../../../components/common/Textarea'
import { Modal } from '../../../components/common/Modal'
import { Skeleton } from '../../../components/common/Skeleton'
import { Alert } from '../../../components/common/Alert'
import { Tabs } from '../../../components/common/Tabs'
import { useToast } from '../../../components/common/Toast'

const DEPARTMENTS = [
  { value: 'operations', ar: 'العمليات والتنظيم الميداني', en: 'Operations & Event Flow' },
  { value: 'media', ar: 'الإعلام والتوثيق', en: 'Media & Documentation' },
  { value: 'reception', ar: 'الاستقبال وإدارة البوابات', en: 'Reception & Gate Check-in' },
  { value: 'marketing', ar: 'التسويق والشراكات', en: 'Marketing & Partnerships' },
  { value: 'logistics', ar: 'الدعم اللوجستي والخدمات', en: 'Logistics & Venue Support' },
]

export const AdminRecruitmentView: React.FC = () => {
  const { t, language } = useLanguage()
  const isAr = language === 'ar'
  const toast = useToast()

  const [activeTab, setActiveTab] = useState<'applications' | 'builder'>('applications')

  const [applications, setApplications] = useState<RecruitmentApplication[]>([])
  const [stats, setStats] = useState<RecruitmentStats | null>(null)
  const [loadingApps, setLoadingApps] = useState(true)
  const [appsError, setAppsError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [lastPage, setLastPage] = useState(1)

  const [selectedApp, setSelectedApp] = useState<RecruitmentApplication | null>(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const [promoteModalApp, setPromoteModalApp] = useState<RecruitmentApplication | null>(null)
  const [department, setDepartment] = useState('operations')
  const [jobTitleAr, setJobTitleAr] = useState('عضو فريق العمل')
  const [jobTitleEn, setJobTitleEn] = useState('Team Member')
  const [promoting, setPromoting] = useState(false)

  const [formConfig, setFormConfig] = useState<RecruitmentForm | null>(null)
  const [loadingForm, setLoadingForm] = useState(true)
  const [savingForm, setSavingForm] = useState(false)
  const [toggling, setToggling] = useState(false)

  const fetchApplications = useCallback(async () => {
    setLoadingApps(true)
    setAppsError(null)
    try {
      const res = await recruitmentService.getApplications({
        search: search.trim() || undefined,
        status: statusFilter || undefined,
        page,
        per_page: 12,
      })
      setApplications(res.applications)
      setStats(res.stats)
      setLastPage(res.pagination.last_page)
    } catch (err: any) {
      setAppsError(err.response?.data?.message || t('states.error'))
    } finally {
      setLoadingApps(false)
    }
  }, [search, statusFilter, page, t])

  const fetchForm = useCallback(async () => {
    setLoadingForm(true)
    try {
      const data = await recruitmentService.getAdminForm()
      setFormConfig(data)
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setLoadingForm(false)
    }
  }, [t, toast])

  useEffect(() => {
    fetchForm()
  }, [fetchForm])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchApplications()
    }, 250)
    return () => clearTimeout(timer)
  }, [fetchApplications])

  const handleToggleOpen = async () => {
    if (!formConfig) return
    setToggling(true)
    try {
      const updated = await recruitmentService.toggleStatus(!formConfig.is_open)
      setFormConfig(updated)
      toast.success(
        updated.is_open ? t('recruitment.admin.status_open') : t('recruitment.admin.status_closed')
      )
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setToggling(false)
    }
  }

  const handleStatusChange = async (
    app: RecruitmentApplication,
    status: Exclude<ApplicationStatus, 'promoted'>
  ) => {
    setUpdatingStatus(true)
    try {
      const updated = await recruitmentService.updateApplicationStatus(app.id, status, adminNotes)
      setSelectedApp(updated)
      setApplications((prev) => prev.map((a) => (a.id === updated.id ? updated : a)))
      fetchApplications()
      toast.success(t('recruitment.admin.status_updated'))
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setUpdatingStatus(false)
    }
  }

  const handlePromote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!promoteModalApp) return
    setPromoting(true)
    try {
      const updated = await recruitmentService.promoteApplicant(promoteModalApp.id, {
        department,
        job_title_ar: jobTitleAr,
        job_title_en: jobTitleEn,
      })
      setPromoteModalApp(null)
      setSelectedApp(updated)
      fetchApplications()
      toast.success(t('recruitment.admin.promoted_success'))
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setPromoting(false)
    }
  }

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formConfig) return

    const validation = validateRecruitmentFields(formConfig.fields, t)
    if (!validation.valid && validation.errorMessage) {
      toast.error(validation.errorMessage)
      return
    }

    setSavingForm(true)
    try {
      const saved = await recruitmentService.updateAdminForm(formConfig)
      setFormConfig(saved)
      toast.success(t('recruitment.admin.form_saved'))
    } catch (err: any) {
      toast.error(err.response?.data?.message || t('states.error'))
    } finally {
      setSavingForm(false)
    }
  }

  const getBadgeVariant = (color?: string): 'success' | 'warning' | 'error' | 'info' | 'neutral' => {
    if (
      color === 'success' ||
      color === 'warning' ||
      color === 'error' ||
      color === 'info' ||
      color === 'neutral'
    ) {
      return color
    }
    return 'neutral'
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <UserPlus className="w-6 h-6 text-brand-700" />
            <span>{t('recruitment.admin.title')}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">{t('recruitment.admin.subtitle')}</p>
        </div>

        {formConfig && (
          <div className="flex items-center gap-3">
            <Badge variant={formConfig.is_open ? 'success' : 'error'} dot>
              {formConfig.is_open
                ? t('recruitment.admin.status_open')
                : t('recruitment.admin.status_closed')}
            </Badge>
            <Button
              variant={formConfig.is_open ? 'outline' : 'primary'}
              size="sm"
              disabled={toggling}
              onClick={handleToggleOpen}
            >
              {formConfig.is_open ? (
                <>
                  <Lock className="w-4 h-4 me-1.5" />
                  <span>{t('recruitment.admin.toggle_close')}</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4 me-1.5" />
                  <span>{t('recruitment.admin.toggle_open')}</span>
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as 'applications' | 'builder')}
        tabs={[
          {
            id: 'applications',
            label: t('recruitment.admin.tab_applications'),
            badge: stats?.total,
          },
          {
            id: 'builder',
            label: t('recruitment.admin.tab_builder'),
          },
        ]}
      />

      {activeTab === 'applications' ? (
        <div className="space-y-5">

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">{t('recruitment.admin.total_apps')}</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats?.total ?? 0}</div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">{t('recruitment.admin.pending_apps')}</div>
              <div className="text-2xl font-extrabold text-amber-600 mt-1">
                {stats?.pending ?? 0}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">{t('recruitment.admin.accepted_apps')}</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                {stats?.accepted ?? 0}
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <div className="text-xs text-slate-500">{t('recruitment.admin.promoted_apps')}</div>
              <div className="text-2xl font-extrabold text-brand-700 mt-1">
                {stats?.promoted ?? 0}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute inset-y-0 my-auto start-3 pointer-events-none" />
              <Input
                value={search}
                onChange={(e) => {
                  setPage(1)
                  setSearch(e.target.value)
                }}
                placeholder={t('recruitment.admin.search_placeholder')}
                className="ps-9"
              />
            </div>

            <div className="w-full sm:w-48">
              <Select
                size="sm"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1)
                  setStatusFilter(e.target.value)
                }}
                options={[
                  { value: '', label: t('recruitment.admin.all_statuses') },
                  { value: 'pending', label: isAr ? 'جديد / قيد الانتظار' : 'Pending' },
                  { value: 'under_review', label: isAr ? 'قيد المراجعة' : 'Under Review' },
                  { value: 'accepted', label: isAr ? 'مقبول' : 'Accepted' },
                  { value: 'rejected', label: isAr ? 'مرفوض' : 'Rejected' },
                  { value: 'promoted', label: isAr ? 'تمت الترقية' : 'Promoted' },
                ]}
              />
            </div>
          </div>

          {appsError && (
            <Alert variant="error" title={t('states.error')}>
              {appsError}
            </Alert>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {loadingApps ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-12 rounded-xl" />
                ))}
              </div>
            ) : applications.length === 0 ? (
              <div className="p-12 text-center">
                <UserPlus className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-sm font-bold text-slate-800">
                  {t('recruitment.admin.empty_title')}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{t('recruitment.admin.empty_desc')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4 text-start">
                        {t('recruitment.admin.col_reference')}
                      </th>
                      <th className="py-3.5 px-4 text-start">
                        {t('recruitment.admin.col_applicant')}
                      </th>
                      <th className="py-3.5 px-4 text-start">
                        {t('recruitment.admin.col_status')}
                      </th>
                      <th className="py-3.5 px-4 text-start">{t('recruitment.admin.col_date')}</th>
                      <th className="py-3.5 px-4 text-end">
                        {t('recruitment.admin.col_actions')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-brand-800">
                          {app.application_number}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-900">{app.applicant_name}</div>
                          <div className="text-xs text-slate-500">{app.applicant_email}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant={getBadgeVariant(app.status_color)} dot>
                            {isAr ? app.status_label_ar : app.status_label_en}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {new Date(app.created_at).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                        </td>
                        <td className="py-3.5 px-4 text-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedApp(app)
                              setAdminNotes(app.admin_notes || '')
                            }}
                          >
                            <Eye className="w-4 h-4 me-1" />
                            <span>{t('states.view')}</span>
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {lastPage > 1 && (
              <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span>
                  {page} / {lastPage}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    {isAr ? 'السابق' : 'Prev'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= lastPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    {isAr ? 'التالي' : 'Next'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (

        <form onSubmit={handleSaveForm} className="space-y-6">
          {loadingForm || !formConfig ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : (
            <>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    required
                    label={t('recruitment.admin.form_title_ar')}
                    value={formConfig.title_ar}
                    onChange={(e) => setFormConfig({ ...formConfig, title_ar: e.target.value })}
                  />
                  <Input
                    required
                    label={t('recruitment.admin.form_title_en')}
                    value={formConfig.title_en}
                    onChange={(e) => setFormConfig({ ...formConfig, title_en: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Textarea
                    rows={2}
                    label={t('recruitment.admin.form_desc_ar')}
                    value={formConfig.description_ar || ''}
                    onChange={(e) =>
                      setFormConfig({ ...formConfig, description_ar: e.target.value })
                    }
                  />
                  <Textarea
                    rows={2}
                    label={t('recruitment.admin.form_desc_en')}
                    value={formConfig.description_en || ''}
                    onChange={(e) =>
                      setFormConfig({ ...formConfig, description_en: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Textarea
                    rows={2}
                    label={t('recruitment.admin.closed_msg_ar')}
                    value={formConfig.closed_message_ar || ''}
                    onChange={(e) =>
                      setFormConfig({ ...formConfig, closed_message_ar: e.target.value })
                    }
                  />
                  <Textarea
                    rows={2}
                    label={t('recruitment.admin.closed_msg_en')}
                    value={formConfig.closed_message_en || ''}
                    onChange={(e) =>
                      setFormConfig({ ...formConfig, closed_message_en: e.target.value })
                    }
                  />
                </div>
              </div>

              <RecruitmentFormBuilder
                formConfig={formConfig}
                saving={savingForm}
                onChange={setFormConfig}
              />
            </>
          )}
        </form>
      )}

      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title={t('recruitment.admin.details_title')}
        subtitle={selectedApp?.application_number}
        maxWidth="lg"
        footer={
          selectedApp && selectedApp.status !== 'promoted' ? (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={updatingStatus}
                onClick={() => handleStatusChange(selectedApp, 'under_review')}
              >
                <span>{t('recruitment.admin.mark_review')}</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={updatingStatus}
                onClick={() => handleStatusChange(selectedApp, 'accepted')}
              >
                <Check className="w-4 h-4 me-1" />
                <span>{t('recruitment.admin.accept')}</span>
              </Button>
              <Button
                variant="danger"
                size="sm"
                disabled={updatingStatus}
                onClick={() => handleStatusChange(selectedApp, 'rejected')}
              >
                <X className="w-4 h-4 me-1" />
                <span>{t('recruitment.admin.reject')}</span>
              </Button>
              {selectedApp.status !== 'rejected' && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPromoteModalApp(selectedApp)}
                >
                  <Sparkles className="w-4 h-4 me-1" />
                  <span>{t('recruitment.admin.promote_btn')}</span>
                </Button>
              )}
            </div>
          ) : null
        }
      >
        {selectedApp && (
          <div className="space-y-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/70 flex justify-between items-start gap-4">
              <div>
                <div className="font-bold text-slate-900">{selectedApp.applicant_name}</div>
                <div className="text-xs text-slate-500">{selectedApp.applicant_email}</div>
                {selectedApp.applicant_phone && (
                  <div className="text-xs text-slate-500">{selectedApp.applicant_phone}</div>
                )}
              </div>
              <Badge variant={getBadgeVariant(selectedApp.status_color)} dot>
                {isAr ? selectedApp.status_label_ar : selectedApp.status_label_en}
              </Badge>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700">
                {t('recruitment.admin.answers_title')}
              </h4>
              <div className="space-y-2 bg-white border border-slate-200 rounded-xl p-3">
                {Object.entries(selectedApp.answers || {}).map(([key, val]) => (
                  <div key={key} className="border-b border-slate-100 last:border-none pb-2">
                    <div className="text-[11px] font-mono text-slate-400">{key}</div>
                    <div className="text-xs text-slate-800 mt-0.5">{String(val)}</div>
                  </div>
                ))}
              </div>
            </div>

            {selectedApp.attachments && Object.keys(selectedApp.attachments).length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700">
                  {t('recruitment.admin.attachments_title')}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(selectedApp.attachments).map(([key, file]) => (
                    <a
                      key={key}
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 text-xs font-medium hover:bg-brand-100"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{file.original_name}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <Textarea
              rows={2}
              label={t('recruitment.admin.admin_notes')}
              placeholder={t('recruitment.admin.admin_notes_placeholder')}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
            />
          </div>
        )}
      </Modal>

      <Modal
        isOpen={Boolean(promoteModalApp)}
        onClose={() => setPromoteModalApp(null)}
        title={t('recruitment.admin.promote_title')}
        subtitle={promoteModalApp?.applicant_name}
        maxWidth="md"
      >
        <form onSubmit={handlePromote} className="space-y-4">
          <div>
            <Select
              label={t('recruitment.admin.department')}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              options={DEPARTMENTS.map((dept) => ({
                value: dept.value,
                label: isAr ? dept.ar : dept.en,
              }))}
            />
          </div>
          <Input
            required
            label={t('recruitment.admin.job_title_ar')}
            value={jobTitleAr}
            onChange={(e) => setJobTitleAr(e.target.value)}
          />
          <Input
            required
            label={t('recruitment.admin.job_title_en')}
            value={jobTitleEn}
            onChange={(e) => setJobTitleEn(e.target.value)}
          />
          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" disabled={promoting}>
              <Sparkles className="w-4 h-4 me-1.5" />
              <span>{t('recruitment.admin.confirm_promote')}</span>
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
