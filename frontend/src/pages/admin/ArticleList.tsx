import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { EmptyState, Loading, Pagination, formatDate } from '../../components/Common'
import { useApp } from '../../context/AppContext'
import type { ArticleListItem, PagedArticles } from '../../types'

export function ArticleList() {
  const { notify } = useApp()
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('all')
  const [data, setData] = useState<PagedArticles<ArticleListItem> | null>(null)
  const [error, setError] = useState('')

  async function load() {
    setError('')
    try {
      setData(await api.get<PagedArticles<ArticleListItem>>(`/admin/articles?page=${page}&pageSize=10&status=${status}`))
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败')
    }
  }

  useEffect(() => {
    void load()
  }, [page, status])

  async function remove(id: number, title: string) {
    if (!window.confirm(`确认删除《${title}》？删除后可在数据库中恢复。`)) return
    try {
      await api.del(`/admin/articles/${id}`)
      notify('删除成功')
      await load()
    } catch (err) {
      notify(err instanceof Error ? err.message : '删除失败')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium">文章管理</h1>
        <div className="flex items-center gap-3">
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              setPage(1)
            }}
          >
            <option value="all">全部状态</option>
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
          </select>
          <Link to="/admin/articles/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
            新建文章
          </Link>
        </div>
      </div>

      {error && <EmptyState title="加载失败" description={error} />}
      {!error && !data && <Loading />}
      {!error && data && data.items.length === 0 && (
        <EmptyState
          title="暂无文章"
          description="还没有符合条件的文章。"
          action={
            <Link to="/admin/articles/new" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
              新建文章
            </Link>
          }
        />
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-normal">标题</th>
                  <th className="px-4 py-3 font-normal">状态</th>
                  <th className="px-4 py-3 font-normal">时间</th>
                  <th className="px-4 py-3 text-right font-normal">操作</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((article) => (
                  <tr key={article.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 text-slate-800">{article.title}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs ${
                          article.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {article.status === 'published' ? '已发布' : '草稿'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDate(article.publishedAt || article.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link className="text-blue-600 hover:underline" to={`/admin/articles/${article.id}/edit`}>
                        编辑
                      </Link>
                      <button
                        className="ml-4 text-red-600 hover:underline"
                        onClick={() => remove(article.id, article.title)}
                      >
                        删除
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}
    </div>
  )
}
