import React, { useEffect, useState, useCallback } from 'react'
import {
  Mail,
  Trash2,
  Eye,
  Search,
  User,
  Phone,
  Calendar,
  Save,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { useToast } from '../../../components/common/Toast'
import { DataTable, type Column } from '../../../components/common/DataTable'
import { Button } from '../../../components/common/Button'
import { Modal } from '../../../components/common/Modal'
import { Input } from '../../../components/common/Input'
import { Select } from '../../../components/common/Select'
import { Textarea } from '../../../components/common/Textarea'
import { Badge } from '../../../components/common/Badge'
import { cmsService } from '../../../api/cms'
import type { ContactMessage } from '../../../types/cms'

export const ContactMessagesView: React.FC = () => {
  const { t, language } = useLanguage()
  const toast = useToast()
  const isRtl = language === 'ar'

  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)

  // Details Modal
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)
  const [modalOpen, setModalOpen] = useState<boolean>(false)
  const [modalStatus, setModalStatus] = useState<string>('read')
  const [modalNotes, setModalNotes] = useState<string>('')
  const [updating, setUpdating] = useState<boolean>(false)

  const loadMessages = useCallback(async () => {
    setLoading(true)
    try {
      const response = await cmsService.getMessages({
        search: searchQuery || undefined,
        status: statusFilter || undefined,
        page: currentPage,
      })
      setMessages(response.messages)
      setUnreadCount(response.unread_count)
      setTotalPages(response.pagination.last_page)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load messages')
    } finally {
      setLoading(false)
    }
  }, [searchQuery, statusFilter, currentPage])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  const handleOpenDetails = async (message: ContactMessage) => {
    try {
      const fresh = await cmsService.getMessage(message.id)
      setSelectedMessage(fresh)
      setModalStatus(fresh.status)
      setModalNotes(fresh.admin_notes || '')
      setModalOpen(true)

      // Update message in state to 'read' if it was unread
      if (message.status === 'unread') {
        setMessages((prev) =>
          prev.map((m) => (m.id === message.id ? { ...m, status: 'read' } : m))
        )
        setUnreadCount((c) => Math.max(0, c - 1))
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to open message details')
    }
  }

  const handleUpdateStatus = async () => {
    if (!selectedMessage) return
    setUpdating(true)

    try {
      const updated = await cmsService.updateMessageStatus(
        selectedMessage.id,
        modalStatus,
        modalNotes
      )
      setSelectedMessage(updated)
      setMessages((prev) =>
        prev.map((m) => (m.id === updated.id ? updated : m))
      )
      toast.success(isRtl ? 'تم تحديث حالة الرسالة بنجاح' : 'Message status updated')
      setModalOpen(false)
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  const handleDelete = async (message: ContactMessage) => {
    if (!window.confirm(t('cms.admin.confirm_delete_message'))) return

    try {
      await cmsService.deleteMessage(message.id)
      setMessages((prev) => prev.filter((m) => m.id !== message.id))
      toast.success(isRtl ? 'تم حذف الرسالة بنجاح' : 'Message deleted successfully')
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete message')
    }
  }

  const getStatusBadge = (status: string, label: { ar: string; en: string }) => {
    const text = isRtl ? label.ar : label.en
    switch (status) {
      case 'unread':
        return <Badge variant="warning">{text}</Badge>
      case 'read':
        return <Badge variant="neutral">{text}</Badge>
      case 'replied':
        return <Badge variant="success">{text}</Badge>
      case 'archived':
        return <Badge variant="info">{text}</Badge>
      default:
        return <Badge variant="neutral">{text}</Badge>
    }
  }

  const columns: Column<ContactMessage>[] = [
    {
      key: 'status',
      header: t('cms.admin.status'),
      render: (item) => getStatusBadge(item.status, item.status_label),
    },
    {
      key: 'name',
      header: t('cms.admin.sender_name'),
      render: (item) => (
        <div>
          <div className="font-bold text-slate-900">{item.name}</div>
          <div className="text-[11px] text-slate-500">{item.email}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      header: t('cms.contact.subject_label'),
      render: (item) => (
        <span className="font-semibold text-slate-800 line-clamp-1 max-w-xs">{item.subject}</span>
      ),
    },
    {
      key: 'created_at',
      header: t('cms.admin.sent_at'),
      render: (item) => (
        <span className="text-slate-500 text-[11px]">
          {new Date(item.created_at).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
        </span>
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
            className="p-1.5 h-auto rounded-lg text-rose-700 hover:bg-rose-50"
            onClick={() => handleOpenDetails(item)}
          >
            <Eye className="w-3.5 h-3.5" />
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
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{t('cms.admin.messages_title')}</h1>
              {unreadCount > 0 && (
                <Badge variant="error">
                  {unreadCount} {isRtl ? 'غير مقروءة' : 'Unread'}
                </Badge>
              )}
            </div>
            <p className="text-slate-500 text-xs sm:text-sm mt-0.5">{t('cms.admin.messages_subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Input
            placeholder={isRtl ? 'بحث في الرسائل والأسماء...' : 'Search messages, senders...'}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(1)
            }}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
          />
        </div>

        <div className="w-full sm:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            options={[
              { value: '', label: isRtl ? 'كافة الرسائل' : 'All Messages' },
              { value: 'unread', label: isRtl ? 'غير مقروءة' : 'Unread' },
              { value: 'read', label: isRtl ? 'تمت القراءة' : 'Read' },
              { value: 'replied', label: isRtl ? 'تم الرد' : 'Replied' },
              { value: 'archived', label: isRtl ? 'مؤرشفة' : 'Archived' },
            ]}
          />
        </div>
      </div>

      {/* Messages DataTable */}
      <DataTable
        data={messages}
        columns={columns}
        isLoading={loading}
        emptyMessage={isRtl ? 'لا توجد رسائل تواصل مطابقة' : 'No matching contact messages'}
        emptySubtitle={isRtl ? 'لم يتم العثور على أي رسائل بالمعايير الحالية.' : 'No inquiries found with the current criteria.'}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        keyExtractor={(item) => item.id}
      />

      {/* Message Details Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t('cms.admin.message_details')}
        maxWidth="lg"
      >
        {selectedMessage && (
          <div className="space-y-6 pt-2">
            {/* Sender card */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                  <User className="w-4 h-4 text-rose-700" />
                  <span>{selectedMessage.name}</span>
                </div>
                {getStatusBadge(selectedMessage.status, selectedMessage.status_label)}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-slate-600 pt-1">
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <a href={`mailto:${selectedMessage.email}`} className="text-rose-700 hover:underline">
                    {selectedMessage.email}
                  </a>
                </div>
                {selectedMessage.phone && (
                  <div className="flex items-center gap-1.5" dir="ltr">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedMessage.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(selectedMessage.created_at).toLocaleString(isRtl ? 'ar-SA' : 'en-US')}</span>
                </div>
              </div>
            </div>

            {/* Subject & Message */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {t('cms.contact.subject_label')}
              </div>
              <h4 className="text-base font-bold text-slate-900">{selectedMessage.subject}</h4>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {t('cms.contact.message_label')}
              </div>
              <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-100 text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">
                {selectedMessage.message}
              </div>
            </div>

            {/* Status & Admin Notes */}
            <div className="border-t border-slate-100 pt-4 space-y-4">
              <Select
                label={t('cms.admin.status')}
                value={modalStatus}
                onChange={(e) => setModalStatus(e.target.value)}
                options={[
                  { value: 'unread', label: isRtl ? 'غير مقروءة' : 'Unread' },
                  { value: 'read', label: isRtl ? 'تمت القراءة' : 'Read' },
                  { value: 'replied', label: isRtl ? 'تم الرد' : 'Replied' },
                  { value: 'archived', label: isRtl ? 'مؤرشفة' : 'Archived' },
                ]}
              />

              <Textarea
                label={t('cms.admin.admin_notes')}
                rows={3}
                placeholder={isRtl ? 'اكتب ملاحظات داخلية لفريق العمل...' : 'Add internal notes for team reference...'}
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                {t('states.cancel')}
              </Button>
              <Button variant="primary" isLoading={updating} onClick={handleUpdateStatus}>
                <Save className="w-4 h-4" />
                <span>{t('cms.admin.update_status')}</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
