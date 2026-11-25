import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  User,
  Mail,
  Phone,
  Briefcase,
  Star,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Button } from '../../../components/common/Button'
import { teamApi } from '../../../api/team'
import type { TeamDepartment, TeamMember } from '../../../types/team'

interface TeamMemberModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  member?: TeamMember | null
}

export const TeamMemberModal: React.FC<TeamMemberModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  member,
}) => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [department, setDepartment] = useState<TeamDepartment>('operations')
  const [jobTitleAr, setJobTitleAr] = useState('')
  const [jobTitleEn, setJobTitleEn] = useState('')
  const [bio, setBio] = useState('')
  const [emergencyContact, setEmergencyContact] = useState('')
  const [isLead, setIsLead] = useState(false)
  const [status, setStatus] = useState<'active' | 'suspended'>('active')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (member) {
      setName(member.name || '')
      setEmail(member.email || '')
      setPhone(member.phone || '')
      setPassword('')
      setDepartment(member.profile?.department || 'operations')
      setJobTitleAr(member.profile?.job_title_ar || '')
      setJobTitleEn(member.profile?.job_title_en || '')
      setBio(member.profile?.bio_ar || member.profile?.bio_en || '')
      setEmergencyContact(member.profile?.emergency_contact || '')
      setIsLead(member.profile?.is_lead || false)
      setStatus(member.status || 'active')
    } else {
      setName('')
      setEmail('')
      setPhone('')
      setPassword('')
      setDepartment('operations')
      setJobTitleAr('')
      setJobTitleEn('')
      setBio('')
      setEmergencyContact('')
      setIsLead(false)
      setStatus('active')
    }
    setError(null)
  }, [member, isOpen])

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (member) {
        // Update member
        await teamApi.updateTeamMember(member.id, {
          name,
          email,
          phone: phone || undefined,
          password: password ? password : undefined,
          status,
          department,
          job_title_ar: jobTitleAr,
          job_title_en: jobTitleEn,
          bio_ar: isRtl ? bio : undefined,
          bio_en: !isRtl ? bio : undefined,
          emergency_contact: emergencyContact || undefined,
          is_lead: isLead,
        })
      } else {
        // Create member
        await teamApi.createTeamMember({
          name,
          email,
          phone: phone || undefined,
          password: password ? password : undefined,
          status,
          department,
          job_title_ar: jobTitleAr,
          job_title_en: jobTitleEn,
          bio_ar: isRtl ? bio : undefined,
          bio_en: !isRtl ? bio : undefined,
          emergency_contact: emergencyContact || undefined,
          is_lead: isLead,
        })
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const departmentOptions: Array<{ id: TeamDepartment; label: string }> = [
    { id: 'operations', label: t('team.departments.operations') },
    { id: 'media', label: t('team.departments.media') },
    { id: 'reception', label: t('team.departments.reception') },
    { id: 'marketing', label: t('team.departments.marketing') },
    { id: 'logistics', label: t('team.departments.logistics') },
  ]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-white rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-2xl overflow-hidden my-8"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-rose-950 p-6 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-amber-300">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold">
                  {member ? t('team.edit_member') : t('team.add_member')}
                </h3>
                <p className="text-xs text-rose-200 mt-0.5">
                  {t('team.subtitle')}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-rose-800" />
                  <span>{t('team.fields.name')}</span> *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Fatima Al-Mansour"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-rose-800" />
                  <span>{t('team.fields.email')}</span> *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="fatima@hijabitalks.com"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-rose-800" />
                  <span>{t('team.fields.phone')}</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+966500000000"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('team.fields.password')}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>
            </div>

            {/* Department & Operational Titles */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('team.fields.department')} *
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as TeamDepartment)}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                >
                  {departmentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('team.fields.job_title_ar')} *
                </label>
                <input
                  type="text"
                  required
                  value={jobTitleAr}
                  onChange={(e) => setJobTitleAr(e.target.value)}
                  placeholder="منسقة فعاليات ميدانية"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20 text-end"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('team.fields.job_title_en')} *
                </label>
                <input
                  type="text"
                  required
                  value={jobTitleEn}
                  onChange={(e) => setJobTitleEn(e.target.value)}
                  placeholder="Field Coordinator"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20 text-start"
                />
              </div>
            </div>

            {/* Bio & Emergency Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {t('team.fields.emergency_contact')}
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="+9665xxxxxxx (Family / Alt)"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">
                  {isRtl ? 'حالة الحساب' : 'Account Status'}
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'active' | 'suspended')}
                  className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
                >
                  <option value="active">{isRtl ? 'نشط (Active)' : 'Active'}</option>
                  <option value="suspended">{isRtl ? 'معطل (Suspended)' : 'Suspended'}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-700">
                {t('team.fields.bio')}
              </label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Brief summary of skills, responsibilities..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
              />
            </div>

            {/* Team Lead Checkbox */}
            <div className="flex items-center gap-2 p-3 bg-amber-50/60 border border-amber-200/80 rounded-2xl">
              <input
                type="checkbox"
                id="is_lead"
                checked={isLead}
                onChange={(e) => setIsLead(e.target.checked)}
                className="w-4 h-4 rounded text-rose-800 focus:ring-rose-800/20 accent-rose-800"
              />
              <label htmlFor="is_lead" className="text-xs font-bold text-amber-950 flex items-center gap-1.5 cursor-pointer">
                <Star className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>{t('team.fields.is_lead')}</span>
              </label>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                {t('states.cancel')}
              </Button>
              <Button type="submit" variant="primary" disabled={loading} className="gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{t('states.save')}</span>
              </Button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
