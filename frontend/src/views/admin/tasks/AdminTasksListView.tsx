import React, { useState, useEffect, useCallback } from 'react'
import {
  CheckSquare,
  List,
  Kanban,
  Plus,
  RefreshCw,
  Search,
  Clock,
  AlertCircle,
  Edit2,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react'
import { useLanguage } from '../../../context/LanguageContext'
import { Badge } from '../../../components/common/Badge'
import { Button } from '../../../components/common/Button'
import { tasksApi } from '../../../api/tasks'
import { eventsService } from '../../../api/events'
import { TaskModal } from './TaskModal'
import type { Task, TaskPriority, TaskStats, TaskStatus } from '../../../types/tasks'
import type { Event } from '../../../types/events'

export const AdminTasksListView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  // View mode
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban')

  // Data & State
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState<TaskStats | null>(null)
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEventId, setSelectedEventId] = useState<string>('all')
  const [selectedPriority, setSelectedPriority] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  // Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // Fetch events
  useEffect(() => {
    eventsService.getPublicEvents({ per_page: 50 }, language)
      .then((res) => {
        if (res && res.events) setEvents(res.events)
      })
      .catch((err) => console.error('Failed to load events:', err))
  }, [language])

  // Fetch tasks & stats
  const fetchTasksData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await tasksApi.getTasks({
        search: searchTerm.trim() || undefined,
        event_id: selectedEventId !== 'all' ? selectedEventId : undefined,
        priority: selectedPriority !== 'all' ? selectedPriority : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        per_page: 100,
      })

      setTasks(res.tasks)
      setStats(res.stats)
    } catch (err: unknown) {
      console.error('Failed to load tasks:', err)
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [searchTerm, selectedEventId, selectedPriority, selectedStatus, t])

  useEffect(() => {
    fetchTasksData()
  }, [fetchTasksData])

  // Quick status update
  const handleStatusChange = async (task: Task, newStatus: TaskStatus) => {
    try {
      await tasksApi.updateStatus(task.id, newStatus)
      await fetchTasksData()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      alert(msg)
    }
  }

  // Delete task
  const handleDelete = async (task: Task) => {
    if (!window.confirm(t('tasks.delete_confirm'))) return

    try {
      await tasksApi.deleteTask(task.id)
      await fetchTasksData()
    } catch (err: unknown) {
      const msg = err && typeof err === 'object' && 'message' in err ? String(err.message) : t('states.error')
      alert(msg)
    }
  }

  const openAddModal = () => {
    setEditingTask(null)
    setModalOpen(true)
  }

  const openEditModal = (task: Task) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const kanbanColumns: Array<{ id: TaskStatus; title: string; color: string }> = [
    { id: 'todo', title: t('tasks.status.todo'), color: 'bg-slate-100 text-slate-700' },
    { id: 'in_progress', title: t('tasks.status.in_progress'), color: 'bg-blue-50 text-blue-800' },
    { id: 'in_review', title: t('tasks.status.in_review'), color: 'bg-amber-50 text-amber-800' },
    { id: 'completed', title: t('tasks.status.completed'), color: 'bg-emerald-50 text-emerald-800' },
  ]

  const getPriorityBadgeVariant = (priority: TaskPriority): 'neutral' | 'info' | 'warning' | 'error' => {
    switch (priority) {
      case 'urgent': return 'error'
      case 'high': return 'warning'
      case 'medium': return 'info'
      default: return 'neutral'
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t('tasks.title')}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('tasks.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'kanban'
                  ? 'bg-white text-rose-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>{t('tasks.views.kanban')}</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                viewMode === 'list'
                  ? 'bg-white text-rose-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>{t('tasks.views.list')}</span>
            </button>
          </div>

          <Button
            variant="outline"
            onClick={fetchTasksData}
            disabled={loading}
            className="text-xs gap-1.5 p-2.5"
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
            <span>{t('tasks.add_task')}</span>
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-slate-400">{t('tasks.kpis.total')}</div>
            <div className="text-xl font-bold text-slate-800 mt-1">{stats.total}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-blue-600">{t('tasks.kpis.in_progress')}</div>
            <div className="text-xl font-bold text-blue-700 mt-1">{stats.in_progress}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-emerald-600">{t('tasks.kpis.completed')}</div>
            <div className="text-xl font-bold text-emerald-700 mt-1">{stats.completed}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
            <div className="text-[11px] font-semibold text-rose-600">{t('tasks.kpis.overdue')}</div>
            <div className="text-xl font-bold text-rose-700 mt-1">{stats.overdue}</div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm col-span-2 sm:col-span-1">
            <div className="text-[11px] font-semibold text-slate-400">{t('tasks.kpis.completion_rate')}</div>
            <div className="text-xl font-bold text-rose-900 mt-1">{stats.completion_rate}%</div>
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isRtl ? 'ابحث في المهام والتوجيهات...' : 'Search tasks...'}
            className="w-full text-xs bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 ps-9 text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
          />
          <div className="absolute start-3 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-4 h-4" />
          </div>
        </div>

        {/* Event Filter */}
        <div className="w-full sm:w-auto min-w-[180px]">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
          >
            <option value="all">{t('tasks.fields.all_events')}</option>
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {isRtl ? ev.title_ar : ev.title_en}
              </option>
            ))}
          </select>
        </div>

        {/* Priority Filter */}
        <div className="w-full sm:w-auto">
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
          >
            <option value="all">{t('tasks.priority.all')}</option>
            <option value="low">{t('tasks.priority.low')}</option>
            <option value="medium">{t('tasks.priority.medium')}</option>
            <option value="high">{t('tasks.priority.high')}</option>
            <option value="urgent">{t('tasks.priority.urgent')}</option>
          </select>
        </div>

        {/* Status Filter (visible in List View) */}
        {viewMode === 'list' && (
          <div className="w-full sm:w-auto">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
            >
              <option value="all">{isRtl ? 'جميع الحالات' : 'All Statuses'}</option>
              <option value="todo">{t('tasks.status.todo')}</option>
              <option value="in_progress">{t('tasks.status.in_progress')}</option>
              <option value="in_review">{t('tasks.status.in_review')}</option>
              <option value="completed">{t('tasks.status.completed')}</option>
              <option value="cancelled">{t('tasks.status.cancelled')}</option>
            </select>
          </div>
        )}
      </div>

      {/* Main Content: Kanban vs List */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-3xl text-xs text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {viewMode === 'kanban' ? (
        /* Kanban Board View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {kanbanColumns.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.id)

            return (
              <div
                key={col.id}
                className="bg-slate-50/70 border border-slate-200/90 rounded-3xl p-4 flex flex-col min-h-[450px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-800">{col.title}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-slate-600 border border-slate-200">
                      {colTasks.length}
                    </span>
                  </div>
                </div>

                {/* Column Tasks Stream */}
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-2.5 relative group"
                    >
                      {/* Priority Tag & Event Pill */}
                      <div className="flex items-center justify-between gap-2">
                        <Badge
                          variant={getPriorityBadgeVariant(task.priority)}
                          className="text-[10px] uppercase font-bold"
                        >
                          {task.priority_label?.[language === 'ar' ? 'ar' : 'en']}
                        </Badge>

                        {task.is_overdue && (
                          <span className="px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 font-bold text-[9px] border border-rose-200 animate-pulse">
                            {t('tasks.messages.overdue_notice')}
                          </span>
                        )}
                      </div>

                      {/* Event badge if attached */}
                      {task.event && (
                        <div className="text-[10px] font-semibold text-rose-900 bg-rose-50/70 px-2 py-0.5 rounded-lg truncate inline-block max-w-full">
                          {isRtl ? task.event.title_ar : task.event.title_en}
                        </div>
                      )}

                      {/* Task Title */}
                      <h4 className="font-bold text-xs text-slate-900 leading-snug">
                        {task.title}
                      </h4>

                      {/* Description snippet */}
                      {task.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {task.description}
                        </p>
                      )}

                      {/* Due Date & Assignees */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                        {task.due_date ? (
                          <div
                            className={`flex items-center gap-1 font-mono text-[10px] ${
                              task.is_overdue ? 'text-rose-600 font-bold' : ''
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>
                              {new Date(task.due_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US', {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[10px]">-</span>
                        )}

                        {/* Assignees avatars stack */}
                        <div className="flex -space-x-1.5 rtl:space-x-reverse">
                          {task.assignees.slice(0, 3).map((a) => (
                            <div
                              key={a.id}
                              title={a.name}
                              className="w-5 h-5 rounded-full bg-rose-800 text-white flex items-center justify-center text-[9px] font-bold border border-white"
                            >
                              {a.name.charAt(0)}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Quick Move & Action Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[11px]">
                        <div className="flex items-center gap-1">
                          {col.id !== 'todo' && (
                            <button
                              onClick={() => {
                                const prev = col.id === 'completed' ? 'in_review' : col.id === 'in_review' ? 'in_progress' : 'todo'
                                handleStatusChange(task, prev)
                              }}
                              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                              title={isRtl ? 'نقل للمرحلة السابقة' : 'Move Back'}
                            >
                              {isRtl ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          {col.id !== 'completed' && (
                            <button
                              onClick={() => {
                                const next = col.id === 'todo' ? 'in_progress' : col.id === 'in_progress' ? 'in_review' : 'completed'
                                handleStatusChange(task, next)
                              }}
                              className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
                              title={isRtl ? 'نقل للمرحلة التالية' : 'Move Next'}
                            >
                              {isRtl ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                            title={t('states.edit')}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(task)}
                            className="p-1 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                            title={t('states.delete')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {colTasks.length === 0 && (
                    <div className="py-8 text-center text-slate-300 text-xs border border-dashed border-slate-200 rounded-2xl">
                      {t('tasks.messages.no_tasks')}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* List / Table View */
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3.5 px-4 text-start">{t('tasks.fields.title')}</th>
                  <th className="py-3.5 px-4 text-start">{t('tasks.fields.event')}</th>
                  <th className="py-3.5 px-4 text-center">{t('tasks.fields.priority')}</th>
                  <th className="py-3.5 px-4 text-center">{t('tasks.fields.status')}</th>
                  <th className="py-3.5 px-4 text-start">{t('tasks.fields.assignees')}</th>
                  <th className="py-3.5 px-4 text-start">{t('tasks.fields.due_date')}</th>
                  <th className="py-3.5 px-4 text-end">{t('states.actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.length > 0 ? (
                  tasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{task.title}</div>
                        {task.description && (
                          <div className="text-[11px] text-slate-400 truncate max-w-xs">
                            {task.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {task.event ? (
                          <span className="font-medium text-rose-900">
                            {isRtl ? task.event.title_ar : task.event.title_en}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <Badge
                          variant={getPriorityBadgeVariant(task.priority)}
                          className="text-[10px] uppercase font-bold"
                        >
                          {task.priority_label?.[language === 'ar' ? 'ar' : 'en']}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                          className="text-[11px] font-bold bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-slate-800"
                        >
                          <option value="todo">{t('tasks.status.todo')}</option>
                          <option value="in_progress">{t('tasks.status.in_progress')}</option>
                          <option value="in_review">{t('tasks.status.in_review')}</option>
                          <option value="completed">{t('tasks.status.completed')}</option>
                          <option value="cancelled">{t('tasks.status.cancelled')}</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1">
                          {task.assignees.map((a) => (
                            <span
                              key={a.id}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-medium"
                            >
                              {a.name}
                            </span>
                          ))}
                          {task.assignees.length === 0 && (
                            <span className="text-slate-400 text-[10px]">{t('tasks.fields.no_assignees')}</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        {task.due_date ? (
                          <span className={task.is_overdue ? 'text-rose-600 font-bold' : 'text-slate-600'}>
                            {new Date(task.due_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => openEditModal(task)}
                            className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(task)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 rounded-lg hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <Sparkles className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                      <span>{t('states.empty')}</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchTasksData}
        task={editingTask}
        defaultEventId={selectedEventId !== 'all' ? Number(selectedEventId) : undefined}
      />
    </div>
  )
}
