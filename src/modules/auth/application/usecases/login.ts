import type { AuthSession } from '@core/infrastructure/auth'

import type {
  AuthRepository,
  LoginInput,
} from '../../domain/repositories/AuthRepository'

export interface LoginUsecase {
  execute(input: LoginInput): Promise<AuthSession>
}

export function createLoginUsecase(repository: AuthRepository): LoginUsecase {
  return {
    execute: (input) => repository.login(input),
  }
}
