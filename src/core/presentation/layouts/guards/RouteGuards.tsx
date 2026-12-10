import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '../../../infrastructure/auth'
import { useLanguage } from '../../../infrastructure/i18n'
import { Spinner } from '../../ui/state/Spinner'

function SessionGate({ label }: { label: string }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center gap-3 text-sm text-muted-foreground">
      <Spinner size="sm" />
      {label}
    </div>
  )
}

/** Wraps a private page: signed-out visitors go to /login and come back. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (status === 'loading') return <SessionGate label={t('auth.session.checking')} />
  if (status !== 'authenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  return <>{children}</>
}

/** Wraps the back office: owner role only, everyone else goes home. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { status, user } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (status === 'loading') return <SessionGate label={t('auth.session.checking')} />
  if (status !== 'authenticated') {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }
  if (user?.role !== 'admin') return <Navigate to="/" replace />
  return <>{children}</>
}

/**
 * Wraps login/register so a signed-in visitor leaves the page. The page they
 * came from, or `?next=`, wins over the account page so checkout resumes.
 */
export function GuestOnly({
  children,
  redirectTo,
}: {
  children: ReactNode
  redirectTo?: string
}) {
  const { status } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (status === 'loading') return <SessionGate label={t('auth.session.checking')} />
  if (status === 'authenticated') {
    const nextParam = new URLSearchParams(location.search).get('next')
    const from =
      (location.state as { from?: string } | null)?.from ??
      (nextParam && nextParam.startsWith('/') ? nextParam : undefined)
    return <Navigate to={redirectTo ?? from ?? '/account'} replace />
  }
  return <>{children}</>
}
