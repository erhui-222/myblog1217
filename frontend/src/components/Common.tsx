import type { ReactNode } from 'react'
import { useApp } from '../context/AppContext'

export function Loading({ text = '加载中...' }: { text?: string }) {
  return <div className="py-16 text-center text-sm text-slate-500">{text}</div>
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
      <div className="text-base font-medium text-slate-700">{title}</div>
      {description && <p className="mt-2 text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Pagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (totalPages <= 1) return null
  return (
    <div className="mt-8 flex items-center justify-center gap-4 text-sm">
      <button
        className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        上一页
      </button>
      <span className="text-slate-500">
        第 {page} / {totalPages} 页
      </span>
      <button
        className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        下一页
      </button>
    </div>
  )
}

export function ToastHost() {
  const { toast } = useApp()
  if (!toast) return null
  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-slate-900 px-5 py-3 text-sm text-white shadow-lg">
      {toast}
    </div>
  )
}

export function formatDate(value: string | null): string {
  if (!value) return '—'
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
