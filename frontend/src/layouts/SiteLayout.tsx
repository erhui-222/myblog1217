import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-2 text-sm ${isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`

export function SiteLayout() {
  const { settings, me } = useApp()
  const [open, setOpen] = useState(false)
  const siteName = settings?.siteName || '个人博客'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-lg font-medium text-slate-900">
            {siteName}
          </Link>
          <button
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="切换导航"
          >
            菜单
          </button>
          <nav className={`${open ? 'block' : 'hidden'} absolute left-4 right-4 top-16 z-10 rounded-lg border border-slate-200 bg-white p-3 md:static md:flex md:gap-2 md:border-0 md:bg-transparent md:p-0`}>
            <NavLink to="/" end className={navClass} onClick={() => setOpen(false)}>
              首页
            </NavLink>
            <NavLink to="/about" className={navClass} onClick={() => setOpen(false)}>
              关于我
            </NavLink>
            {me && (
              <NavLink to="/admin" className={navClass} onClick={() => setOpen(false)}>
                管理后台
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {siteName}
          {settings?.icpNumber ? ` · ${settings.icpNumber}` : ''}
        </div>
      </footer>
    </div>
  )
}
