import type { AuthSession } from '@core/infrastructure/auth'

import type {
  AuthRepository,
  RegisterInput,
} from '../../domain/repositories/AuthRepository'

export interface RegisterUsecase {
  execute(input: RegisterInput): Promise<AuthSession>
}

export function createRegisterUsecase(
  repository: AuthRepository,
): RegisterUsecase {
  return {
    execute: (input) => repository.register(input),
  }
}
