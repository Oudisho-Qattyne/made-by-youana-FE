import type { User, UserRole } from '../../domain/entities/user'

/** What Django returns (snake_case, role as a string). */
export interface ApiUser {
  id: number
  email: string
  display_name?: string | null
  phone?: string | null
  role?: string | null
  is_staff?: boolean | null
}

export function mapUserRole(role: string | null | undefined): UserRole {
  return role === 'admin' ? 'admin' : 'customer'
}

export function mapUser(api: ApiUser): User {
  return {
    id: api.id,
    email: api.email,
    displayName: api.display_name ?? '',
    phone: api.phone ?? '',
    role: mapUserRole(api.role),
    isStaff: Boolean(api.is_staff),
  }
}
