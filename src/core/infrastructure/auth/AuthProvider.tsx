import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

import type { TokenStore } from '../api/tokenStore'
import type { AuthSession, AuthStatus, AuthUser } from './types'

export interface AuthContextValue {
  user: AuthUser | null
  status: AuthStatus
  isAuthenticated: boolean
  isAdmin: boolean
  /** Store tokens, then mark the session signed in. Used by login/register. */
  setSession: (session: AuthSession) => void
  /** Replace the cached user after a profile update. */
  setUser: (user: AuthUser) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export interface AuthProviderProps {
  children: ReactNode
  /** Same store the ApiClient reads, so refresh and UI agree on the session. */
  tokenStore: TokenStore
  /** Restores the session on boot, usually the auth module's `/me` use case. */
  resolveUser: () => Promise<AuthUser>
  /** Registers a callback for "refresh failed, session over" from the client. */
  subscribeToSessionExpiry?: (handler: () => void) => () => void
}

export function AuthProvider({
  children,
  tokenStore,
  resolveUser,
  subscribeToSessionExpiry,
}: AuthProviderProps) {
  const [user, setUserState] = useState<AuthUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      if (!tokenStore.getRefreshToken()) {
        if (!cancelled) setStatus('anonymous')
        return
      }
      try {
        const restored = await resolveUser()
        if (cancelled) return
        setUserState(restored)
        setStatus('authenticated')
      } catch {
        if (cancelled) return
        tokenStore.clear()
        setUserState(null)
        setStatus('anonymous')
      }
    }

    void restore()
    return () => {
      cancelled = true
    }
  }, [resolveUser, tokenStore])

  useEffect(() => {
    if (!subscribeToSessionExpiry) return
    return subscribeToSessionExpiry(() => {
      setUserState(null)
      setStatus('anonymous')
    })
  }, [subscribeToSessionExpiry])

  const setSession = useCallback(
    (session: AuthSession) => {
      tokenStore.setTokens(session.tokens)
      setUserState(session.user)
      setStatus('authenticated')
    },
    [tokenStore],
  )

  const setUser = useCallback((next: AuthUser) => {
    setUserState(next)
    setStatus('authenticated')
  }, [])

  const logout = useCallback(() => {
    tokenStore.clear()
    setUserState(null)
    setStatus('anonymous')
  }, [tokenStore])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && user !== null,
      isAdmin: Boolean(user && (user.role === 'admin' || user.isStaff)),
      setSession,
      setUser,
      logout,
    }),
    [user, status, setSession, setUser, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }
  return context
}

export interface CurrentUserState {
  user: AuthUser | null
  status: AuthStatus
  isAuthenticated: boolean
  isAdmin: boolean
}

/** Read-only view for screens that only display the signed-in user. */
export function useCurrentUser(): CurrentUserState {
  const { user, status, isAuthenticated, isAdmin } = useAuth()
  return { user, status, isAuthenticated, isAdmin }
}
