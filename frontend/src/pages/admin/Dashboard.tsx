import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Loading, formatDate } from '../../components/Common'
import type { DashboardStats } from '../../types'

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)

  useEffect(() => {
    api.get<DashboardStats>('/admin/stats').then(setStats).catch(console.error)
  }, [])

  const cards = stats
    ? [
        { label: '文章总数', value: String(stats.total) },
        { label: '近 30 天新增', value: String(stats.recent30) },
        { label: '最近发布时间', value: formatDate(stats.lastPublishedAt) },
      ]
    : []

  return (
    <div>
      <h1 className="text-xl font-medium">仪表盘</h1>
      <p className="mt-2 text-sm text-slate-500">文章数据概览</p>

      {!stats && <Loading />}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="text-sm text-slate-500">{card.label}</div>
            <div className="mt-3 text-2xl font-medium text-slate-900">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/admin/articles/new" className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm text-white">
          写文章
        </Link>
        <Link
          to="/admin/articles"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700"
        >
          管理文章
        </Link>
      </div>
    </div>
  )
}
