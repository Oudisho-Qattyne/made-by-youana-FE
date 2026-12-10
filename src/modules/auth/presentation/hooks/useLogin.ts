import { useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'

import { useAuth } from '@core/infrastructure/auth'

import { createLoginUsecase } from '../../application/usecases/login'
import { useAuthRepository } from './useAuthRepository'

export function useLogin() {
  const repository = useAuthRepository()
  const { setSession } = useAuth()
  const usecase = useMemo(() => createLoginUsecase(repository), [repository])

  return useMutation({
    mutationFn: async (input: { email: string; password: string }) => {
      const session = await usecase.execute(input)
      setSession(session)
      return session
    },
  })
}
