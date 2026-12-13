import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { createGetBraceletUsecase } from '../../application/usecases/getBracelet'
import { createListBeadsUsecase } from '../../application/usecases/listBeads'
import { createListCategoriesUsecase } from '../../application/usecases/listCategories'
import { createListBraceletsUsecase } from '../../application/usecases/listBracelets'
import type { BraceletListQuery } from '../../domain/repositories/CatalogRepository'
import { useCatalogRepository } from './useCatalogRepository'

export function useBracelets(query: BraceletListQuery = {}) {
  const repository = useCatalogRepository()
  const usecase = useMemo(
    () => createListBraceletsUsecase(repository),
    [repository],
  )

  return useQuery({
    queryKey: ['catalog', 'bracelets', query],
    queryFn: () => usecase.execute(query),
  })
}

export function useBracelet(slug: string | undefined) {
  const repository = useCatalogRepository()
  const usecase = useMemo(() => createGetBraceletUsecase(repository), [repository])

  return useQuery({
    queryKey: ['catalog', 'bracelet', slug],
    queryFn: () => usecase.execute(slug as string),
    enabled: Boolean(slug),
  })
}

export function useBeads() {
  const repository = useCatalogRepository()
  const usecase = useMemo(() => createListBeadsUsecase(repository), [repository])

  return useQuery({
    queryKey: ['catalog', 'beads'],
    queryFn: () => usecase.execute(),
  })
}

export function useCategories() {
  const repository = useCatalogRepository()
  const usecase = useMemo(
    () => createListCategoriesUsecase(repository),
    [repository],
  )

  return useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: () => usecase.execute(),
  })
}
