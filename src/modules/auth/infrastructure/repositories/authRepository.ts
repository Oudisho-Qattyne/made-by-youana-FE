import type { ApiClient } from '@core/infrastructure/api'
import type { AuthSession } from '@core/infrastructure/auth'

import { mapUser } from '../../application/mappers/userMapper'
import type { ApiUser } from '../../application/mappers/userMapper'
import type {
  AuthRepository,
  LoginInput,
  ProfilePatch,
  RegisterInput,
} from '../../domain/repositories/AuthRepository'

interface SessionResponse {
  access: string
  refresh: string
  user: ApiUser
}

function toSession(response: SessionResponse): AuthSession {
  return {
    user: mapUser(response.user),
    tokens: { access: response.access, refresh: response.refresh },
  }
}

export function createAuthRepository(api: ApiClient): AuthRepository {
  return {
    async login(input: LoginInput) {
      const response = await api.post<SessionResponse>('/auth/login/', {
        email: input.email,
        password: input.password,
      })
      return toSession(response)
    },

    async register(input: RegisterInput) {
      const response = await api.post<SessionResponse>('/auth/register/', {
        email: input.email,
        password: input.password,
        display_name: input.displayName,
        phone: input.phone ?? '',
      })
      return toSession(response)
    },

    async currentUser() {
      return mapUser(await api.get<ApiUser>('/auth/me/'))
    },

    async updateProfile(patch: ProfilePatch) {
      return mapUser(
        await api.patch<ApiUser>('/auth/me/', {
          display_name: patch.displayName,
          phone: patch.phone,
        }),
      )
    },
  }
}
