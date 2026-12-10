import { useMemo } from 'react'

import { apiClient } from '@core/infrastructure/api'

import { createCatalogRepository } from '../../infrastructure/repositories/catalogRepository'

export function useCatalogRepository() {
  return useMemo(() => createCatalogRepository(apiClient), [])
}
