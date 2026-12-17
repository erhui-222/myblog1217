import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { api, ApiError } from '../../api/client'
import { EmptyState, Loading, formatDate } from '../../components/Common'
import type { ArticleDetail as ArticleDetailType } from '../../types'

export function ArticleDetail() {
  const { id } = useParams()
  const [article, setArticle] = useState<ArticleDetailType | null>(null)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let alive = true
    setArticle(null)
    setError('')
    setNotFound(false)
    api
      .get<ArticleDetailType>(`/articles/${id}`)
      .then((result) => {
        if (alive) setArticle(result)
      })
      .catch((err: unknown) => {
        if (!alive) return
        if (err instanceof ApiError && err.code === 404) setNotFound(true)
        else setError(err instanceof Error ? err.message : '加载失败')
      })
    return () => {
      alive = false
    }
  }, [id])

  if (notFound) {
    return (
      <EmptyState
        title="文章不存在或已被删除"
        description="这篇内容可能已经下线了。"
        action={
          <Link to="/" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
            返回首页
          </Link>
        }
      />
    )
  }
  if (error) return <EmptyState title="加载失败" description={error} />
  if (!article) return <Loading />

  return (
    <article className="rounded-2xl bg-white px-5 py-8 shadow-sm sm:px-10 sm:py-10">
      <Link to="/" className="text-sm text-slate-500 hover:text-slate-900">
        ← 返回列表
      </Link>
      <h1 className="mt-6 text-2xl font-medium sm:text-3xl">{article.title}</h1>
      <p className="mt-3 text-xs text-slate-400">
        博主 · {formatDate(article.publishedAt || article.createdAt)}
      </p>
      <div className="md-body mt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </div>
    </article>
  )
}
