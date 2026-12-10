import { useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'

import { useAuth } from '@core/infrastructure/auth'

import { createRegisterUsecase } from '../../application/usecases/register'
import type { RegisterInput } from '../../domain/repositories/AuthRepository'
import { useAuthRepository } from './useAuthRepository'

export function useRegister() {
  const repository = useAuthRepository()
  const { setSession } = useAuth()
  const usecase = useMemo(() => createRegisterUsecase(repository), [repository])

  return useMutation({
    mutationFn: async (input: RegisterInput) => {
      const session = await usecase.execute(input)
      setSession(session)
      return session
    },
  })
}
