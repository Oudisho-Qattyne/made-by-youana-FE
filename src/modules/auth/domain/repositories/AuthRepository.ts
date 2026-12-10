import type { AuthSession } from '@core/infrastructure/auth'

import type { User } from '../entities/user'

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  email: string
  password: string
  displayName: string
  phone?: string
}

export interface ProfilePatch {
  displayName?: string
  phone?: string
}

/** Domain interface. Infrastructure supplies the Django REST implementation. */
export interface AuthRepository {
  login(input: LoginInput): Promise<AuthSession>
  register(input: RegisterInput): Promise<AuthSession>
  currentUser(): Promise<User>
  updateProfile(patch: ProfilePatch): Promise<User>
}
