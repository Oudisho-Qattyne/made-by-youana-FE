import type { User } from '../../domain/entities/user'
import type { AuthRepository } from '../../domain/repositories/AuthRepository'

export interface LoadSessionUsecase {
  execute(): Promise<User>
}

/** Called by AuthProvider on boot to turn stored tokens into a user. */
export function createLoadSessionUsecase(
  repository: AuthRepository,
): LoadSessionUsecase {
  return {
    execute: () => repository.currentUser(),
  }
}
