import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import MDEditor from '@uiw/react-md-editor'
import '@uiw/react-md-editor/markdown-editor.css'
import { api } from '../../api/client'
import { Loading } from '../../components/Common'
import { useApp } from '../../context/AppContext'
import type { ArticleDetail } from '../../types'

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-700 focus:outline-none'

export function ArticleEdit() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { notify } = useApp()
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    let alive = true
    api
      .get<ArticleDetail>(`/admin/articles/${id}`)
      .then((article) => {
        if (!alive) return
        setTitle(article.title)
        setSummary(article.summary)
        setContent(article.content)
        setStatus(article.status)
      })
      .catch((err: unknown) => notify(err instanceof Error ? err.message : '加载失败'))
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [id, notify])

  async function uploadImage(file: File) {
    try {
      const result = await api.upload<{ url: string }>('/admin/uploads', file)
      setContent((current) => `${current}\n![图片](${result.url})\n`)
      notify('图片上传成功')
    } catch (err) {
      notify(err instanceof Error ? err.message : '图片上传失败')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return notify('请填写标题')
    if (!content.trim()) return notify('请填写正文')
    setSaving(true)
    const payload = { title, summary, content, status }
    try {
      if (isEdit) await api.put(`/admin/articles/${id}`, payload)
      else await api.post('/admin/articles', payload)
      notify(isEdit ? '保存成功' : '创建成功')
      navigate('/admin/articles')
    } catch (err) {
      notify(err instanceof Error ? err.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loading />

  return (
    <form onSubmit={submit}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium">{isEdit ? '编辑文章' : '新建文章'}</h1>
        <div className="flex items-center gap-3">
          <select
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
          >
            <option value="draft">保存为草稿</option>
            <option value="published">发布</option>
          </select>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-slate-900 px-5 py-2 text-sm text-white disabled:opacity-50"
          >
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-5 rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <label className="block text-sm text-slate-700">
          标题
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="文章标题" />
        </label>
        <label className="block text-sm text-slate-700">
          摘要（留空则自动截取正文前 120 字）
          <textarea className={`${inputClass} h-20 resize-y`} value={summary} onChange={(e) => setSummary(e.target.value)} />
        </label>
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm text-slate-700">正文（Markdown）</span>
            <label className="cursor-pointer text-sm text-blue-600 hover:underline">
              插入图片
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) void uploadImage(file)
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <div data-color-mode="light">
            <MDEditor height={420} value={content} onChange={(value) => setContent(value || '')} />
          </div>
        </div>
      </div>
    </form>
  )
}
