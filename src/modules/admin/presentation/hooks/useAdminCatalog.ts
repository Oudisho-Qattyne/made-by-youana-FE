import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import { createAdminCatalogRepository } from '../../infrastructure/repositories/adminCatalogRepository'
import type {
  AdminBeadInput,
  AdminBraceletInput,
  AdminListQuery,
} from '../../domain/entities/adminCatalog'

export function useAdminCatalogRepository() {
  return useMemo(() => createAdminCatalogRepository(apiClient), [])
}

function useInvalidateCatalog() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] })
    void queryClient.invalidateQueries({ queryKey: ['catalog'] })
  }
}

export function useAdminBeads(query: AdminListQuery = {}, enabled = true) {
  const repository = useAdminCatalogRepository()
  return useQuery({
    queryKey: ['admin', 'beads', query],
    queryFn: () => repository.listBeads(query),
    enabled,
  })
}

export function useAdminBracelets(query: AdminListQuery = {}) {
  const repository = useAdminCatalogRepository()
  return useQuery({
    queryKey: ['admin', 'bracelets', query],
    queryFn: () => repository.listBracelets(query),
  })
}

/** Full detail (composition + gallery) for the edit dialog. */
export function useAdminBracelet(id: number | null) {
  const repository = useAdminCatalogRepository()
  return useQuery({
    queryKey: ['admin', 'bracelet', id],
    queryFn: () => repository.getBracelet(id as number),
    enabled: id !== null,
  })
}

export function useCreateBead() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (input: AdminBeadInput) => repository.createBead(input),
    onSuccess: invalidate,
  })
}

export function useUpdateBead() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AdminBeadInput }) =>
      repository.updateBead(id, input),
    onSuccess: invalidate,
  })
}

export function useDeleteBead() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => repository.deleteBead(id),
    onSuccess: invalidate,
  })
}

export function useCreateBracelet() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (input: AdminBraceletInput) => repository.createBracelet(input),
    onSuccess: invalidate,
  })
}

export function useUpdateBracelet() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AdminBraceletInput }) =>
      repository.updateBracelet(id, input),
    onSuccess: invalidate,
  })
}

export function useDeleteBracelet() {
  const repository = useAdminCatalogRepository()
  const invalidate = useInvalidateCatalog()
  return useMutation({
    mutationFn: (id: number) => repository.deleteBracelet(id),
    onSuccess: invalidate,
  })
}
