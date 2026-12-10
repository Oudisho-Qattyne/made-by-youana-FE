export interface CartBraceletSummary {
  id: number
  name: string
  slug: string
  price: number
  stock: number
  coverImage: string | null
}

export interface CartLine {
  id: number
  bracelet: CartBraceletSummary
  quantity: number
  stock: number
  isAvailable: boolean
  availableQuantity: number
  lineTotal: number
}

export type CartIssueReason = 'inactive' | 'out_of_stock' | 'quantity'

export interface CartIssue {
  itemId: number
  bracelet: string
  reason: CartIssueReason
}

export interface Cart {
  items: CartLine[]
  itemCount: number
  lineCount: number
  subtotal: number
  deliveryFee: number
  total: number
  issues: CartIssue[]
}

/** Guest cart rows: a display snapshot, replaced by the server on merge. */
export interface GuestLine {
  braceletId: number
  slug: string
  name: string
  price: number
  image: string | null
  quantity: number
  stock: number
}

export type MergeSkipReason = 'not_found' | 'inactive' | 'out_of_stock'

export interface MergeSkipped {
  bracelet: number | string
  name: string
  reason: MergeSkipReason
}

export interface MergeResult {
  added: { bracelet: number; name: string; quantity: number; clamped: boolean }[]
  skipped: MergeSkipped[]
}

/** What the UI renders, identical for guests and signed-in customers. */
export interface CartLineView {
  key: string
  braceletId: number
  name: string
  slug: string
  price: number
  quantity: number
  stock: number
  image: string | null
  isAvailable: boolean
  lineTotal: number
}

export interface CartView {
  items: CartLineView[]
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
  issues: CartIssue[]
}
