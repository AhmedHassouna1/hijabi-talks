import React, { useState, useEffect, useCallback } from 'react'
import {
  CheckSquare,
  Clock,
  Calendar,
  RefreshCw,
  Sparkles,
  Play,
  Check,
} from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { tasksApi } from '../../api/tasks'
import type { Task, TaskPriority, TaskStatus } from '../../types/tasks'

export const TeamTasksView: React.FC = () => {
  const { t, language } = useLanguage()
  const isRtl = language === 'ar'

  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  const fetchMyTasks = useCallback(async () => {
    setLoading(true)
    try {
      const data = await tasksApi.getMyTasks({
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
      })
      setTasks(data)
    } catch (err: unknown) {
      console.error('Failed to load team tasks:', err)
    } finally {
      setLoading(false)
    }
  }, [selectedStatus])

  useEffect(() => {
    fetchMyTasks()
  }, [fetchMyTasks])

  const handleUpdateStatus = async (taskId: number, newStatus: TaskStatus) => {
    try {
      await tasksApi.updateMyTaskStatus(taskId, newStatus)
      await fetchMyTasks()
    } catch (err: unknown) {
      console.error('Failed to update task status:', err)
    }
  }

  const getPriorityBadgeVariant = (priority: TaskPriority): 'neutral' | 'info' | 'warning' | 'error' => {
    switch (priority) {
      case 'urgent': return 'error'
      case 'high': return 'warning'
      case 'medium': return 'info'
      default: return 'neutral'
    }
  }

  const completedCount = tasks.filter((t) => t.status === 'completed').length
  const pendingCount = tasks.length - completedCount

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center font-bold">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              {t('tasks.my_tasks_title')}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('tasks.my_tasks_subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={fetchMyTasks}
            disabled={loading}
            className="text-xs gap-1.5 p-2.5"
            title={isRtl ? 'تحديث' : 'Refresh'}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </Button>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-800/20"
          >
            <option value="all">{isRtl ? 'جميع المهام' : 'All Tasks'}</option>
            <option value="todo">{t('tasks.status.todo')}</option>
            <option value="in_progress">{t('tasks.status.in_progress')}</option>
            <option value="in_review">{t('tasks.status.in_review')}</option>
            <option value="completed">{t('tasks.status.completed')}</option>
          </select>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
          <div className="text-[11px] font-semibold text-slate-400">{t('tasks.kpis.total')}</div>
          <div className="text-xl font-bold text-slate-800 mt-1">{tasks.length}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm">
          <div className="text-[11px] font-semibold text-blue-600">{isRtl ? 'مهام متبقية' : 'Pending Tasks'}</div>
          <div className="text-xl font-bold text-blue-700 mt-1">{pendingCount}</div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-sm col-span-2 sm:col-span-1">
          <div className="text-[11px] font-semibold text-emerald-600">{t('tasks.status.completed')}</div>
          <div className="text-xl font-bold text-emerald-700 mt-1">{completedCount}</div>
        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-200/90 shadow-sm">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-rose-800" />
            <span>{t('states.loading')}</span>
          </div>
        ) : tasks.length > 0 ? (
          tasks.map((task) => {
            const isCompleted = task.status === 'completed'

            return (
              <div
                key={task.id}
                className={`bg-white rounded-3xl p-5 border transition-all space-y-3 shadow-sm ${
                  isCompleted
                    ? 'border-emerald-200/80 bg-emerald-50/20 opacity-80'
                    : 'border-slate-200/90 hover:shadow-md'
                }`}
              >
                {/* Header row: Event & Priority */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {task.event && (
                      <span className="text-[11px] font-bold text-rose-900 bg-rose-50 px-2.5 py-1 rounded-xl">
                        {isRtl ? task.event.title_ar : task.event.title_en}
                      </span>
                    )}
                    <Badge
                      variant={getPriorityBadgeVariant(task.priority)}
                      className="text-[10px] uppercase font-bold"
                    >
                      {task.priority_label?.[language === 'ar' ? 'ar' : 'en']}
                    </Badge>
                  </div>

                  <Badge
                    variant={
                      task.status === 'completed'
                        ? 'success'
                        : task.status === 'in_progress'
                        ? 'info'
                        : task.status === 'in_review'
                        ? 'warning'
                        : 'neutral'
                    }
                    className="text-[10px] font-bold"
                  >
                    {task.status_label?.[language === 'ar' ? 'ar' : 'en']}
                  </Badge>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className={`text-sm font-bold text-slate-900 ${isCompleted ? 'line-through text-slate-500' : ''}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {task.description}
                    </p>
                  )}
                </div>

                {/* Meta details & Quick Status Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                    {task.due_date && (
                      <div className={`flex items-center gap-1 font-mono ${task.is_overdue ? 'text-rose-600 font-bold' : ''}`}>
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {new Date(task.due_date).toLocaleDateString(isRtl ? 'ar-SA' : 'en-US')}
                        </span>
                        {task.is_overdue && (
                          <span className="text-[9px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold ms-1">
                            {t('tasks.messages.overdue_notice')}
                          </span>
                        )}
                      </div>
                    )}
                    {task.completed_at && (
                      <div className="flex items-center gap-1 text-emerald-600 font-medium">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {new Date(task.completed_at).toLocaleTimeString(isRtl ? 'ar-SA' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-2">
                    {task.status === 'todo' && (
                      <Button
                        variant="secondary"
                        onClick={() => handleUpdateStatus(task.id, 'in_progress')}
                        className="text-xs py-1.5 px-3 gap-1.5"
                      >
                        <Play className="w-3 h-3" />
                        <span>{isRtl ? 'بدء العمل' : 'Start'}</span>
                      </Button>
                    )}

                    {task.status === 'in_progress' && (
                      <>
                        <Button
                          variant="outline"
                          onClick={() => handleUpdateStatus(task.id, 'in_review')}
                          className="text-xs py-1.5 px-2.5"
                        >
                          {isRtl ? 'طلب مراجعة' : 'Ready for Review'}
                        </Button>
                        <Button
                          variant="primary"
                          onClick={() => handleUpdateStatus(task.id, 'completed')}
                          className="text-xs py-1.5 px-3 gap-1 bg-emerald-700 hover:bg-emerald-800"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isRtl ? 'إكمال المهمة' : 'Mark Done'}</span>
                        </Button>
                      </>
                    )}

                    {task.status === 'in_review' && (
                      <Button
                        variant="primary"
                        onClick={() => handleUpdateStatus(task.id, 'completed')}
                        className="text-xs py-1.5 px-3 gap-1 bg-emerald-700 hover:bg-emerald-800"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isRtl ? 'تأكيد الإنجاز' : 'Approve & Complete'}</span>
                      </Button>
                    )}

                    {task.status === 'completed' && (
                      <button
                        onClick={() => handleUpdateStatus(task.id, 'in_progress')}
                        className="text-[11px] text-slate-400 hover:text-slate-700 font-medium underline"
                      >
                        {isRtl ? 'إعادة فتح المهمة' : 'Reopen'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center text-slate-400 border border-slate-200/90 shadow-sm space-y-2">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-medium">
              {t('tasks.messages.no_tasks')}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
