import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Loading } from '../components/Common'
import { useApp } from '../context/AppContext'

export function ProtectedRoute() {
  const { me, authLoading } = useApp()
  const location = useLocation()

  if (authLoading) return <Loading text="正在检查登录状态..." />
  if (!me) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
