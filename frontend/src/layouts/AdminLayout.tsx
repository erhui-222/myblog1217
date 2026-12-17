import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-4 py-2.5 text-sm ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`

const links = [
  { to: '/admin', label: '仪表盘', end: true },
  { to: '/admin/articles', label: '文章管理', end: false },
  { to: '/admin/settings', label: '站点设置', end: false },
  { to: '/admin/password', label: '修改密码', end: false },
]

export function AdminLayout() {
  const { me, refreshMe, notify } = useApp()
  const navigate = useNavigate()

  async function logout() {
    try {
      await api.post('/auth/logout')
      await refreshMe()
      notify('已退出登录')
      navigate('/admin/login')
    } catch (error) {
      notify(error instanceof Error ? error.message : '退出失败')
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 md:flex">
      <aside className="border-b border-slate-200 bg-white md:w-56 md:shrink-0 md:border-b-0 md:border-r">
        <div className="px-5 py-5 text-base font-medium">博客后台</div>
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 md:block md:space-y-1 md:overflow-visible md:px-3">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div className="text-sm text-slate-600">欢迎回来，{me?.username || '管理员'}</div>
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" onClick={logout}>
            退出登录
          </button>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
