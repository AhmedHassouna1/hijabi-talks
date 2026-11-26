import React from 'react'
import { Inbox, ChevronLeft, ChevronRight } from 'lucide-react'
import { SkeletonRow } from './Skeleton'
import { useLanguage } from '../../context/LanguageContext'

export interface Column<T> {
  key: string
  header: string
  render?: (item: T, index: number) => React.ReactNode
  className?: string
}

export interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  isLoading?: boolean
  emptyMessage?: string
  emptySubtitle?: string
  emptyAction?: React.ReactNode
  currentPage?: number
  totalPages?: number
  onPageChange?: (page: number) => void
  keyExtractor?: (item: T, index: number) => string | number
  className?: string
}

export function DataTable<T>({
  data,
  columns,
  isLoading = false,
  emptyMessage,
  emptySubtitle,
  emptyAction,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  keyExtractor,
  className = '',
}: DataTableProps<T>) {
  const { language } = useLanguage()
  const resolvedEmptyMessage =
    emptyMessage ?? (language === 'ar' ? 'لا توجد بيانات متاحة حالياً' : 'No data available')
  const resolvedEmptySubtitle =
    emptySubtitle ?? (language === 'ar' ? 'لم يتم العثور على أي سجلات في هذا القسم.' : 'No records were found in this section.')
  return (
    <div className={`bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-slate-500 font-semibold">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3.5 px-4 text-start ${col.className || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-slate-700">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={columns.length} className="p-0">
                    <SkeletonRow cols={columns.length} />
                  </td>
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 px-4 text-center">
                  <div className="max-w-xs mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                      <Inbox className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-slate-800">{resolvedEmptyMessage}</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{resolvedEmptySubtitle}</p>
                    </div>
                    {emptyAction && <div className="pt-2">{emptyAction}</div>}
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={keyExtractor ? keyExtractor(item, index) : index}
                  className="hover:bg-slate-50/70 transition-colors"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`py-3.5 px-4 ${col.className || ''}`}>
                      {col.render
                        ? col.render(item, index)
                        : (item as Record<string, unknown>)[col.key] !== undefined
                        ? String((item as Record<string, unknown>)[col.key])
                        : '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isLoading && totalPages > 1 && onPageChange && (
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            {language === 'ar' ? 'صفحة' : 'Page'}{' '}
            <span className="font-semibold text-slate-700">{currentPage}</span>{' '}
            {language === 'ar' ? 'من' : 'of'}{' '}
            <span className="font-semibold text-slate-700">{totalPages}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-slate-600 transition-colors"
              aria-label="Previous page"
            >
              <ChevronRight className="w-4 h-4 rtl:rotate-0 rotate-180" />
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer text-slate-600 transition-colors"
              aria-label="Next page"
            >
              <ChevronLeft className="w-4 h-4 rtl:rotate-0 rotate-180" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
