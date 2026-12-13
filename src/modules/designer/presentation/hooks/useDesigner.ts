import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import type { SaveDesignInput } from '../../domain/repositories/DesignerRepository'
import { createDesignerRepository } from '../../infrastructure/repositories/designerRepository'

export function useDesignerRepository() {
  return useMemo(() => createDesignerRepository(apiClient), [])
}

export function useDesignerSettings() {
  const repository = useDesignerRepository()
  return useQuery({
    queryKey: ['designer', 'settings'],
    queryFn: () => repository.settings(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useDesignerBeads() {
  const repository = useDesignerRepository()
  return useQuery({
    queryKey: ['designer', 'beads'],
    queryFn: () => repository.beads(),
    staleTime: 60 * 1000,
  })
}

export function useMyDesigns(enabled: boolean) {
  const repository = useDesignerRepository()
  return useQuery({
    queryKey: ['designer', 'designs'],
    queryFn: () => repository.designs(),
    enabled,
  })
}

export function useDesign(id: number | undefined) {
  const repository = useDesignerRepository()
  return useQuery({
    queryKey: ['designer', 'design', id],
    queryFn: () => repository.design(id as number),
    enabled: Boolean(id),
  })
}

export function useSaveDesign() {
  const repository = useDesignerRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SaveDesignInput) => repository.save(input),
    onSuccess: (design) => {
      queryClient.setQueryData(['designer', 'design', design.id], design)
      void queryClient.invalidateQueries({ queryKey: ['designer', 'designs'] })
    },
  })
}

export function useDeleteDesign() {
  const repository = useDesignerRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => repository.remove(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['designer', 'designs'] })
    },
  })
}
