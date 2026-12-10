import { createContext, useContext } from 'react'

import type { AddToCartDetail } from '@core/infrastructure/cart-events'

import type { CartView, MergeResult } from '../domain/entities/cart'

export class CartOperationError extends Error {
  readonly code: 'out_of_stock' | 'inactive' | 'unknown'

  constructor(code: 'out_of_stock' | 'inactive' | 'unknown') {
    super(code)
    this.name = 'CartOperationError'
    this.code = code
  }
}

export interface CartContextValue {
  cart: CartView | undefined
  isGuest: boolean
  isPending: boolean
  isError: boolean
  refetch: () => void
  busy: boolean
  add: (bracelet: AddToCartDetail, quantity?: number) => Promise<{ clamped: boolean }>
  setQuantity: (key: string, quantity: number) => Promise<{ clamped: boolean }>
  removeLine: (key: string) => Promise<void>
  clear: () => Promise<void>
  mergeNotice: MergeResult | null
  dismissMergeNotice: () => void
  lastError: string | null
  clearError: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside <CartProvider>.')
  return context
}
