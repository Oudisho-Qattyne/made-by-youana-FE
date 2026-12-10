import type { AuthRole, AuthUser } from '@core/infrastructure/auth'

/** The auth module's view of a person; structurally the core session user. */
export type User = AuthUser
export type UserRole = AuthRole
