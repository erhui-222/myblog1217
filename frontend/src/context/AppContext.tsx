import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { api, ApiError } from '../api/client'
import type { AdminUser, SiteSetting } from '../types'

interface AppContextValue {
  me: AdminUser | null
  settings: SiteSetting | null
  authLoading: boolean
  toast: string | null
  refreshMe: () => Promise<void>
  refreshSettings: () => Promise<void>
  notify: (message: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<AdminUser | null>(null)
  const [settings, setSettings] = useState<SiteSetting | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [toast, setToast] = useState<string | null>(null)

  const refreshMe = useCallback(async () => {
    try {
      setMe(await api.get<AdminUser>('/auth/me'))
    } catch (error) {
      if (!(error instanceof ApiError && error.code === 401)) console.error(error)
      setMe(null)
    } finally {
      setAuthLoading(false)
    }
  }, [])

  const refreshSettings = useCallback(async () => {
    try {
      setSettings(await api.get<SiteSetting>('/settings'))
    } catch (error) {
      console.error(error)
    }
  }, [])

  const notify = useCallback((message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(null), 3000)
  }, [])

  useEffect(() => {
    void refreshMe()
    void refreshSettings()
  }, [refreshMe, refreshSettings])

  useEffect(() => {
    if (settings) document.title = settings.seoTitle || settings.siteName
  }, [settings])

  const value = useMemo(
    () => ({ me, settings, authLoading, toast, refreshMe, refreshSettings, notify }),
    [me, settings, authLoading, toast, refreshMe, refreshSettings, notify],
  )
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
