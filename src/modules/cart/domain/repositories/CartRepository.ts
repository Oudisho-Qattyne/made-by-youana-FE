import type { Cart, MergeResult } from '../entities/cart'

export interface MergeInput {
  bracelet: number
  quantity: number
  name?: string
}

export interface AddResult {
  cart: Cart
  clamped: boolean
  requestedQuantity: number
}

export interface CartRepository {
  get(): Promise<Cart>
  add(braceletId: number, quantity: number): Promise<AddResult>
  updateQuantity(itemId: number, quantity: number): Promise<AddResult>
  remove(itemId: number): Promise<Cart>
  clear(): Promise<Cart>
  merge(items: MergeInput[]): Promise<MergeResult & { cart: Cart }>
}
