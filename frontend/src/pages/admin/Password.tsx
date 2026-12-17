import { useState } from 'react'
import type { FormEvent } from 'react'
import { api } from '../../api/client'
import { useApp } from '../../context/AppContext'

const inputClass = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-700 focus:outline-none'

export function Password() {
  const { notify } = useApp()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!oldPassword || !newPassword) return notify('请填写原密码和新密码')
    if (newPassword.length < 6) return notify('新密码至少 6 位')
    if (newPassword !== confirmPassword) return notify('两次输入的新密码不一致')
    setSaving(true)
    try {
      await api.put('/auth/password', { oldPassword, newPassword })
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      notify('密码修改成功')
    } catch (err) {
      notify(err instanceof Error ? err.message : '修改失败')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <h1 className="text-xl font-medium">修改密码</h1>
      <p className="mt-2 text-sm text-slate-500">修改后请使用新密码登录</p>
      <form onSubmit={submit} className="mt-6 max-w-md space-y-4 rounded-xl bg-white p-6 shadow-sm">
        <label className="block text-sm text-slate-700">
          原密码
          <input
            className={inputClass}
            type="password"
            autoComplete="current-password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
          />
        </label>
        <label className="block text-sm text-slate-700">
          新密码（至少 6 位）
          <input
            className={inputClass}
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </label>
        <label className="block text-sm text-slate-700">
          确认新密码
          <input
            className={inputClass}
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm text-white disabled:opacity-50"
        >
          {saving ? '提交中...' : '确认修改'}
        </button>
      </form>
    </div>
  )
}
