import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { EmptyState, Loading, ToastHost } from './components/Common'
import { AppProvider } from './context/AppContext'
import { AdminLayout } from './layouts/AdminLayout'
import { SiteLayout } from './layouts/SiteLayout'
import { ArticleDetail } from './pages/site/ArticleDetail'
import { About } from './pages/site/About'
import { Home } from './pages/site/Home'
import { ProtectedRoute } from './router/ProtectedRoute'

const Login = lazy(() => import('./pages/admin/Login').then((m) => ({ default: m.Login })))
const Dashboard = lazy(() => import('./pages/admin/Dashboard').then((m) => ({ default: m.Dashboard })))
const ArticleList = lazy(() => import('./pages/admin/ArticleList').then((m) => ({ default: m.ArticleList })))
const ArticleEdit = lazy(() => import('./pages/admin/ArticleEdit').then((m) => ({ default: m.ArticleEdit })))
const Settings = lazy(() => import('./pages/admin/Settings').then((m) => ({ default: m.Settings })))
const Password = lazy(() => import('./pages/admin/Password').then((m) => ({ default: m.Password })))

function NotFound() {
  return (
    <EmptyState
      title="页面不存在"
      action={
        <Link to="/" className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
          返回首页
        </Link>
      }
    />
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/post/:id" element={<ArticleDetail />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="/admin/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<Dashboard />} />
                <Route path="/admin/articles" element={<ArticleList />} />
                <Route path="/admin/articles/new" element={<ArticleEdit />} />
                <Route path="/admin/articles/:id/edit" element={<ArticleEdit />} />
                <Route path="/admin/settings" element={<Settings />} />
                <Route path="/admin/password" element={<Password />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
        <ToastHost />
      </AppProvider>
    </BrowserRouter>
  )
}
