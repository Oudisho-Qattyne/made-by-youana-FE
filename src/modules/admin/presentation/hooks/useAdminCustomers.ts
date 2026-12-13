import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import type { AdminCustomerQuery } from '../../domain/entities/adminCustomers'
import { createAdminCustomersRepository } from '../../infrastructure/repositories/adminCustomersRepository'

export function useAdminCustomersRepository() {
  return useMemo(() => createAdminCustomersRepository(apiClient), [])
}

export function useAdminCustomers(query: AdminCustomerQuery = {}) {
  const repository = useAdminCustomersRepository()
  return useQuery({
    queryKey: ['admin', 'customers', query],
    queryFn: () => repository.list(query),
  })
}

export function useAdminCustomer(id: number | undefined) {
  const repository = useAdminCustomersRepository()
  return useQuery({
    queryKey: ['admin', 'customer', id],
    queryFn: () => repository.profile(id as number),
    enabled: Boolean(id),
  })
}
