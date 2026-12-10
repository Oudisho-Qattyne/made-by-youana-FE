import { useMemo } from 'react'

import { apiClient } from '@core/infrastructure/api'

import type { AuthRepository } from '../../domain/repositories/AuthRepository'
import { createAuthRepository } from '../../infrastructure/repositories/authRepository'

/** Hooks are the only place infrastructure is wired to the UI. */
export function useAuthRepository(): AuthRepository {
  return useMemo(() => createAuthRepository(apiClient), [])
}
