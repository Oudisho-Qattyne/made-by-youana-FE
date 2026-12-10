import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import type { AdminSiteInput } from '../../domain/entities/adminSite'
import { createAdminSiteRepository } from '../../infrastructure/repositories/adminSiteRepository'

export function useAdminSiteRepository() {
  return useMemo(() => createAdminSiteRepository(apiClient), [])
}

export function useAdminSiteSettings() {
  const repository = useAdminSiteRepository()
  return useQuery({
    queryKey: ['admin', 'site'],
    queryFn: () => repository.get(),
  })
}

export function useUpdateAdminSite() {
  const repository = useAdminSiteRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AdminSiteInput) => repository.update(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'site'] })
    },
  })
}
