import { useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'

import { useAuth } from '@core/infrastructure/auth'

import { createUpdateProfileUsecase } from '../../application/usecases/updateProfile'
import type { ProfilePatch } from '../../domain/repositories/AuthRepository'
import { useAuthRepository } from './useAuthRepository'

export function useUpdateProfile() {
  const repository = useAuthRepository()
  const { setUser } = useAuth()
  const usecase = useMemo(
    () => createUpdateProfileUsecase(repository),
    [repository],
  )

  return useMutation({
    mutationFn: async (patch: ProfilePatch) => {
      const updated = await usecase.execute(patch)
      setUser(updated)
      return updated
    },
  })
}
