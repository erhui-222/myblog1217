import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { EmptyState, Loading, Pagination, formatDate } from '../../components/Common'
import { useApp } from '../../context/AppContext'
import type { ArticleListItem, PagedArticles } from '../../types'

export function Home() {
  const { settings } = useApp()
  const [page, setPage] = useState(1)
  const [data, setData] = useState<PagedArticles<ArticleListItem> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setError('')
    api
      .get<PagedArticles<ArticleListItem>>(`/articles?page=${page}&pageSize=10`)
      .then((result) => {
        if (alive) setData(result)
      })
      .catch((err: unknown) => {
        if (alive) setError(err instanceof Error ? err.message : '加载失败')
      })
    return () => {
      alive = false
    }
  }, [page])

  return (
    <div>
      <section className="mb-10 rounded-2xl bg-white px-6 py-10 shadow-sm sm:px-10">
        <h1 className="text-2xl font-medium sm:text-3xl">{settings?.siteName || '个人博客'}</h1>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">
          {settings?.tagline || '记录技术、生活与思考'}
        </p>
      </section>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">最新文章</h2>
        <span className="text-sm text-slate-500">共 {data?.total ?? 0} 篇</span>
      </div>

      {error && <EmptyState title="加载失败" description={error} />}
      {!error && !data && <Loading />}
      {!error && data && data.items.length === 0 && (
        <EmptyState title="暂无文章" description="博主还没有发布文章，稍后再来看看吧。" />
      )}

      {!error && data && data.items.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {data.items.map((article) => (
              <Link
                key={article.id}
                to={`/post/${article.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-5 transition hover:border-slate-400 hover:shadow-sm"
              >
                <h3 className="text-lg font-medium text-slate-900">{article.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{article.summary}</p>
                <p className="mt-4 text-xs text-slate-400">{formatDate(article.publishedAt || article.createdAt)}</p>
              </Link>
            ))}
          </div>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}
    </div>
  )
}
