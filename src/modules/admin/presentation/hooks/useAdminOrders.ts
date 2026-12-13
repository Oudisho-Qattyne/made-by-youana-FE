import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import type {
  AdminDeliveryInput,
  AdminOrderQuery,
  AdminOrderStatus,
} from '../../domain/entities/adminOrders'
import { createAdminOrdersRepository } from '../../infrastructure/repositories/adminOrdersRepository'

export function useAdminOrdersRepository() {
  return useMemo(() => createAdminOrdersRepository(apiClient), [])
}

function useInvalidateOrders() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] })
    void queryClient.invalidateQueries({ queryKey: ['admin', 'order'] })
    void queryClient.invalidateQueries({ queryKey: ['orders'] })
    // Confirming or cancelling moves bracelet stock, so the storefront is stale.
    void queryClient.invalidateQueries({ queryKey: ['catalog'] })
  }
}

export function useAdminOrders(query: AdminOrderQuery = {}) {
  const repository = useAdminOrdersRepository()
  return useQuery({
    queryKey: ['admin', 'orders', query],
    queryFn: () => repository.listOrders(query),
  })
}

export function useAdminOrder(number: string | undefined) {
  const repository = useAdminOrdersRepository()
  return useQuery({
    queryKey: ['admin', 'order', number],
    queryFn: () => repository.getOrder(number as string),
    enabled: Boolean(number),
  })
}

export function useChangeOrderStatus() {
  const repository = useAdminOrdersRepository()
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({ number, status }: { number: string; status: AdminOrderStatus }) =>
      repository.changeStatus(number, status),
    onSuccess: invalidate,
  })
}

export function useSetOrderDelivery() {
  const repository = useAdminOrdersRepository()
  const invalidate = useInvalidateOrders()
  return useMutation({
    mutationFn: ({
      number,
      input,
    }: {
      number: string
      input: AdminDeliveryInput
    }) => repository.setDelivery(number, input),
    onSuccess: invalidate,
  })
}
