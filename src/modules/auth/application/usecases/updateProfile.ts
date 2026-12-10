import type { User } from '../../domain/entities/user'
import type {
  AuthRepository,
  ProfilePatch,
} from '../../domain/repositories/AuthRepository'

export interface UpdateProfileUsecase {
  execute(patch: ProfilePatch): Promise<User>
}

export function createUpdateProfileUsecase(
  repository: AuthRepository,
): UpdateProfileUsecase {
  return {
    execute: (patch) => repository.updateProfile(patch),
  }
}
