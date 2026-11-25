import React, { useState, useEffect, useCallback } from 'react'
import {
  Users,
  UserCheck,
  Star,
  Calendar,
  Search,
  Plus,
  Edit2,
  Trash2,
  Mail,
  Phone,
  Briefcase,
  AlertCircle,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Badge } from '../../../components/common/Badge'
import { Button } from '../../../components/common/Button'
import { teamApi } from '../../../api/team'
import { TeamMemberModal } from './TeamMemberModal'
import { MemberEventsModal } from './MemberEventsModal'
import type { TeamMember, TeamStats } from '../../../types/team'

export const AdminTeamListView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  // State
  const [members, setMembers] = useState<TeamMember[]>([])
  const [stats, setStats] = useState<TeamStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDept, setSelectedDept] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  // Modals state
  const [memberModalOpen, setMemberModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)

  const [eventsModalOpen, setEventsModalOpen] = useState(false)
  const [managingMember, setManagingMember] = useState<TeamMember | null>(null)

  // Fetch data
  const fetchData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await teamApi.getTeamMembers({
        search: searchTerm.trim() || undefined,
        department: selectedDept !== 'all' ? selectedDept : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        per_page: 50,
      })

      setMembers(res.members)
      setStats(res.stats)
    } catch (err: unknown) {
      console.error('Failed to load team data:', err)
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [searchTerm, selectedDept, selectedStatus, t])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // Handle member delete
  const handleDelete = async (member: TeamMember) => {
    if (!window.confirm(isRtl ? `هل أنت متأكد من حذف عضو الفريق "${member.name}"؟` : `Are you sure you want to remove team member "${member.name}"?`)) {
      return
    }

    try {
      await teamApi.deleteTeamMember(member.id)
      await fetchData()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      alert(msg)
    }
  }

  const openAddModal = () => {
    setEditingMember(null)
    setMemberModalOpen(true)
  }

  const openEditModal = (member: TeamMember) => {
    setEditingMember(member)
    setMemberModalOpen(true)
  }

  const openEventsModal = (member: TeamMember) => {
    setManagingMember(member)
    setEventsModalOpen(true)
  }

  const departmentsList: Array<{ id: string; label: string }> = [
    { id: 'all', label: t('team.departments.all') },
    { id: 'operations', label: t('team.departments.operations') },
    { id: 'media', label: t('team.departments.media') },
    { id: 'reception', label: t('team.departments.reception') },
    { id: 'marketing', label: t('team.departments.marketing') },
    { id: 'logistics', label: t('team.departments.logistics') },
  ]

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t('team.title')}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('team.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={fetchData}
            disabled={loading}
            className="text-xs gap-1.5"
            title={isRtl ? 'تحديث' : 'Refresh'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>

          <Button
            variant="primary"
            onClick={openAddModal}
            className="text-xs font-bold gap-2 py-2.5"
          >
            <Plus className="w-4 h-4" />
            <span>{t('team.add_member')}</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>{t('team.kpis.total_members')}</span>
            </div>
            <div className="text-xl font-bold text-slate-800 mt-1">{stats.total_members}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{t('team.kpis.active_members')}</span>
            </div>
            <div className="text-xl font-bold text-emerald-700 mt-1">{stats.active_members}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-amber-600 flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span>{t('team.kpis.leads_count')}</span>
            </div>
            <div className="text-xl font-bold text-amber-700 mt-1">{stats.leads_count}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-rose-600 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-rose-600" />
              <span>{t('team.kpis.total_assignments')}</span>
            </div>
            <div className="text-xl font-bold text-rose-800 mt-1">{stats.total_event_assignments}</div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isRtl ? 'ابحث بالاسم أو البريد الإلكتروني أو الهاتف...' : 'Search by name, email, or phone...'}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 ps-9 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
            />
            <div className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
          </div>

          {/* Status Select */}
          <div className="w-full sm:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
            >
              <option value="all">{isRtl ? 'جميع الحالات' : 'All Statuses'}</option>
              <option value="active">{isRtl ? 'نشط فقط' : 'Active Only'}</option>
              <option value="suspended">{isRtl ? 'معطل فقط' : 'Suspended Only'}</option>
            </select>
          </div>
        </div>

        {/* Department Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-400 me-2">
            {t('team.departments.title')}:
          </span>
          {departmentsList.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setSelectedDept(dept.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                selectedDept === dept.id
                  ? 'bg-rose-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {dept.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Members Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
        {error && (
          <div className="p-4 bg-rose-50 border-b border-rose-100 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 text-start">{t('team.fields.name')}</th>
                <th className="py-3.5 px-4 text-start">{t('team.fields.department')}</th>
                <th className="py-3.5 px-4 text-start">{isRtl ? 'المسمى الوظيفي' : 'Job Title'}</th>
                <th className="py-3.5 px-4 text-center">{t('team.fields.assigned_events')}</th>
                <th className="py-3.5 px-4 text-center">{isRtl ? 'الحالة' : 'Status'}</th>
                <th className="py-3.5 px-4 text-end">{t('states.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-rose-800" />
                    <span>{t('states.loading')}</span>
                  </td>
                </tr>
              ) : members.length > 0 ? (
                members.map((member) => {
                  const profile = member.profile
                  const isLead = profile?.is_lead

                  return (
                    <tr key={member.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* Name & Contact Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-900 to-rose-700 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                            {member.name.charAt(0)}
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span>{member.name}</span>
                              {isLead && (
                                <span title={t('team.fields.is_lead')}>
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                              <span className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                <span>{member.email}</span>
                              </span>
                              {member.phone && (
                                <span className="flex items-center gap-1">
                                  <Phone className="w-3 h-3" />
                                  <span>{member.phone}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Department Badge */}
                      <td className="py-3.5 px-4">
                        {profile?.department ? (
                          <Badge variant="info" className="text-[10px] font-semibold">
                            {isRtl ? profile.department_label?.ar : profile.department_label?.en}
                          </Badge>
                        ) : (
                          <span className="text-slate-400 text-[11px]">-</span>
                        )}
                      </td>

                      {/* Job Title */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {profile ? (isRtl ? profile.job_title_ar : profile.job_title_en) : member.role_label?.[language === 'ar' ? 'ar' : 'en']}
                          </span>
                        </div>
                      </td>

                      {/* Assigned Events Count Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => openEventsModal(member)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-900 transition-colors text-[11px] font-bold text-slate-700"
                          title={isRtl ? 'إدارة فعاليات العضو' : 'Manage Member Events'}
                        >
                          <Calendar className="w-3.5 h-3.5 text-rose-800" />
                          <span>{member.assigned_events_count}</span>
                        </button>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <Badge
                          variant={member.status === 'active' ? 'success' : 'error'}
                          className="text-[10px] font-bold"
                        >
                          {member.status === 'active'
                            ? (isRtl ? 'نشط' : 'Active')
                            : (isRtl ? 'معطل' : 'Suspended')}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEventsModal(member)}
                            className="p-1.5 text-slate-400 hover:text-rose-900 hover:bg-slate-100 rounded-lg transition-all"
                            title={t('team.assign_event')}
                          >
                            <Calendar className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEditModal(member)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all"
                            title={t('states.edit')}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(member)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all"
                            title={t('states.delete')}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-2 text-slate-300">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <span>{t('states.empty')}</span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <TeamMemberModal
        isOpen={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        onSuccess={fetchData}
        member={editingMember}
      />

      <MemberEventsModal
        isOpen={eventsModalOpen}
        onClose={() => setEventsModalOpen(false)}
        member={managingMember}
        onUpdated={fetchData}
      />
    </div>
  )
}
