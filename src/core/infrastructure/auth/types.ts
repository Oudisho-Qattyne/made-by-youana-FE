import type { TokenPair } from '../api/tokenStore'

export type AuthRole = 'customer' | 'admin'
export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

/** The shape every screen may rely on, independent of the auth module. */
export interface AuthUser {
  id: number
  email: string
  displayName: string
  phone: string
  role: AuthRole
  isStaff: boolean
}

export interface AuthSession {
  user: AuthUser
  tokens: TokenPair
}
