import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

import { setActiveCurrency } from '../../domain/money'
import { apiClient } from '../api'

import { fetchSiteSettings } from './siteRepository'
import { FALLBACK_SITE_SETTINGS } from './types'
import type { SiteSettings } from './types'

type SiteStatus = 'loading' | 'ready' | 'error'

interface SiteContextValue {
  settings: SiteSettings
  status: SiteStatus
  refresh: () => Promise<void>
}

const SiteContext = createContext<SiteContextValue | null>(null)

function applyBranding(settings: SiteSettings) {
  document.title = settings.tagline
    ? `${settings.shopName} — ${settings.tagline}`
    : settings.shopName

  const href = settings.logo || '/favicon.png'
  let icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!icon) {
    icon = document.createElement('link')
    icon.rel = 'icon'
    document.head.appendChild(icon)
  }
  icon.href = href
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SITE_SETTINGS)
  const [status, setStatus] = useState<SiteStatus>('loading')

  const refresh = useCallback(async () => {
    try {
      const loaded = await fetchSiteSettings(apiClient)
      setSettings(loaded)
      setActiveCurrency(loaded.currency)
      setStatus('ready')
    } catch {
      // Keep the fallback branding; the shell must stay usable offline.
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    applyBranding(settings)
  }, [settings])

  const value = useMemo<SiteContextValue>(
    () => ({ settings, status, refresh }),
    [settings, status, refresh],
  )

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite(): SiteContextValue {
  const context = useContext(SiteContext)
  if (!context) {
    throw new Error('useSite must be used inside <SiteProvider>.')
  }
  return context
}
