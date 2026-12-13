import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'
import { cartCountStore } from '@core/infrastructure/cart-count'

import type { AddressInput, PlaceOrderInput } from '../../domain/entities/order'
import { createOrdersRepository } from '../../infrastructure/repositories/ordersRepository'

export function useOrdersRepository() {
  return useMemo(() => createOrdersRepository(apiClient), [])
}

export function useCheckoutCart(enabled = true) {
  const repository = useOrdersRepository()
  return useQuery({
    queryKey: ['orders', 'checkout-cart'],
    queryFn: () => repository.cart(),
    enabled,
  })
}

export function useCustomDesign(id: number | undefined) {
  const repository = useOrdersRepository()
  return useQuery({
    queryKey: ['orders', 'design-quote', id],
    queryFn: () => repository.designQuote(id as number),
    enabled: Boolean(id),
  })
}

export function useAddresses() {
  const repository = useOrdersRepository()
  return useQuery({
    queryKey: ['orders', 'addresses'],
    queryFn: () => repository.addresses(),
  })
}

export function useCreateAddress() {
  const repository = useOrdersRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AddressInput) => repository.createAddress(input),
    onSuccess: (address) => {
      void queryClient.invalidateQueries({ queryKey: ['orders', 'addresses'] })
      queryClient.setQueryData(['orders', 'addresses'], (current: unknown) =>
        Array.isArray(current) ? [...current, address] : [address],
      )
    },
  })
}

export function usePlaceOrder() {
  const repository = useOrdersRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: PlaceOrderInput) => repository.place(input),
    onSuccess: () => {
      cartCountStore.set(0)
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export function useOrders() {
  const repository = useOrdersRepository()
  return useQuery({
    queryKey: ['orders', 'list'],
    queryFn: () => repository.list(),
  })
}

export function useOrder(number: string | undefined) {
  const repository = useOrdersRepository()
  return useQuery({
    queryKey: ['orders', 'detail', number],
    queryFn: () => repository.detail(number as string),
    enabled: Boolean(number),
  })
}
