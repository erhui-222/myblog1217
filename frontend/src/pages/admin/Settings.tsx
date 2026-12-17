import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../../api/client'
import { Loading } from '../../components/Common'
import { useApp } from '../../context/AppContext'
import type { SiteSetting } from '../../types'

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-700 focus:outline-none'
const textareaClass = `${inputClass} h-24 resize-y`

interface ContactForm {
  label: string
  url: string
}

export function Settings() {
  const { refreshSettings, notify } = useApp()
  const [form, setForm] = useState<SiteSetting | null>(null)
  const [contacts, setContacts] = useState<ContactForm[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api
      .get<SiteSetting>('/settings')
      .then((setting) => {
        setForm(setting)
        setContacts(setting.contacts.map((item) => ({ label: item.label, url: item.url })))
      })
      .catch((err: unknown) => notify(err instanceof Error ? err.message : '加载失败'))
  }, [notify])

  function set<K extends keyof SiteSetting>(key: K, value: SiteSetting[K]) {
    setForm((current) => (current ? { ...current, [key]: value } : current))
  }

  async function uploadAvatar(file: File) {
    try {
      const result = await api.upload<{ url: string }>('/admin/uploads', file)
      set('avatar', result.url)
      notify('头像上传成功')
    } catch (err) {
      notify(err instanceof Error ? err.message : '上传失败')
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!form) return
    setSaving(true)
    try {
      await api.put('/admin/settings', { ...form, contacts })
      await refreshSettings()
      notify('站点设置已保存')
    } catch (err) {
      notify(err instanceof Error ? err.message : '保存失败')
    } finally {
      setSaving(false)
    }
  }

  if (!form) return <Loading />

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-medium">站点设置</h1>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-5 py-2 text-sm text-white disabled:opacity-50"
        >
          {saving ? '保存中...' : '保存设置'}
        </button>
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-medium">基础信息</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-700">
            博客名称
            <input className={inputClass} value={form.siteName} onChange={(e) => set('siteName', e.target.value)} />
          </label>
          <label className="block text-sm text-slate-700">
            一句话简介
            <input className={inputClass} value={form.tagline} onChange={(e) => set('tagline', e.target.value)} />
          </label>
        </div>
        <div className="mt-4 flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm text-slate-700">
              头像地址
              <input className={inputClass} value={form.avatar} onChange={(e) => set('avatar', e.target.value)} />
            </label>
          </div>
          <label className="cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700">
            上传头像
            <input
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void uploadAvatar(file)
                e.target.value = ''
              }}
            />
          </label>
        </div>
        {form.avatar && (
          <img src={form.avatar} alt="头像预览" className="mt-4 h-20 w-20 rounded-full object-cover" />
        )}
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-medium">关于我</h2>
        <label className="mt-4 block text-sm text-slate-700">
          昵称
          <input className={inputClass} value={form.aboutName} onChange={(e) => set('aboutName', e.target.value)} />
        </label>
        <label className="mt-4 block text-sm text-slate-700">
          个人介绍（支持 Markdown）
          <textarea className={textareaClass} value={form.aboutContent} onChange={(e) => set('aboutContent', e.target.value)} />
        </label>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-medium">联系方式</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-700">
            邮箱
            <input className={inputClass} value={form.contactEmail} onChange={(e) => set('contactEmail', e.target.value)} />
          </label>
          <label className="block text-sm text-slate-700">
            GitHub
            <input className={inputClass} value={form.githubUrl} onChange={(e) => set('githubUrl', e.target.value)} />
          </label>
        </div>
        <div className="mt-4 space-y-3">
          {contacts.map((contact, index) => (
            <div key={index} className="flex flex-wrap gap-3">
              <input
                className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="名称"
                value={contact.label}
                onChange={(e) =>
                  setContacts((current) => current.map((item, i) => (i === index ? { ...item, label: e.target.value } : item)))
                }
              />
              <input
                className="min-w-[180px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="链接"
                value={contact.url}
                onChange={(e) =>
                  setContacts((current) => current.map((item, i) => (i === index ? { ...item, url: e.target.value } : item)))
                }
              />
              <button
                type="button"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-red-600"
                onClick={() => setContacts((current) => current.filter((_, i) => i !== index))}
              >
                删除
              </button>
            </div>
          ))}
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
            onClick={() => setContacts((current) => [...current, { label: '', url: '' }])}
          >
            + 添加联系方式
          </button>
        </div>
      </section>

      <section className="rounded-xl bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-medium">备案与 SEO</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-slate-700">
            备案号
            <input className={inputClass} value={form.icpNumber} onChange={(e) => set('icpNumber', e.target.value)} />
          </label>
          <label className="block text-sm text-slate-700">
            站点 title
            <input className={inputClass} value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} />
          </label>
        </div>
        <label className="mt-4 block text-sm text-slate-700">
          站点 description
          <input className={inputClass} value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} />
        </label>
      </section>
    </form>
  )
}
