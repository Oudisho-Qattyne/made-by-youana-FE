import type { ApiClient } from '@core/infrastructure/api'

import type {
  Cart,
  CartIssue,
  CartLine,
  CartLineView,
  MergeResult,
  MergeSkipped,
} from '../../domain/entities/cart'
import type {
  AddResult,
  CartRepository,
  MergeInput,
} from '../../domain/repositories/CartRepository'

interface ApiBraceletSummary {
  id: number
  name: string
  slug: string
  price: string
  stock: number
  cover_image: string | null
}

interface ApiCartItem {
  id: number
  bracelet: ApiBraceletSummary
  quantity: number
  stock: number
  is_available: boolean
  available_quantity: number
  line_total: string
}

interface ApiCart {
  items: ApiCartItem[]
  item_count: number
  line_count: number
  subtotal: string
  delivery_fee: string
  total: string
  issues: { item_id: number; bracelet: string; reason: CartIssue['reason'] }[]
}

function mapCart(api: ApiCart): Cart {
  return {
    items: api.items.map(
      (item): CartLine => ({
        id: item.id,
        bracelet: {
          id: item.bracelet.id,
          name: item.bracelet.name,
          slug: item.bracelet.slug,
          price: Number.parseFloat(item.bracelet.price),
          stock: item.bracelet.stock,
          coverImage: item.bracelet.cover_image,
        },
        quantity: item.quantity,
        stock: item.stock,
        isAvailable: item.is_available,
        availableQuantity: item.available_quantity,
        lineTotal: Number.parseFloat(item.line_total),
      }),
    ),
    itemCount: api.item_count,
    lineCount: api.line_count,
    subtotal: Number.parseFloat(api.subtotal),
    deliveryFee: Number.parseFloat(api.delivery_fee),
    total: Number.parseFloat(api.total),
    issues: api.issues.map((issue) => ({
      itemId: issue.item_id,
      bracelet: issue.bracelet,
      reason: issue.reason,
    })),
  }
}

function view(items: CartLine[]): CartLineView[] {
  return items.map((item) => ({
    key: String(item.id),
    braceletId: item.bracelet.id,
    name: item.bracelet.name,
    slug: item.bracelet.slug,
    price: item.bracelet.price,
    quantity: item.quantity,
    stock: item.stock,
    image: item.bracelet.coverImage,
    isAvailable: item.isAvailable,
    lineTotal: item.lineTotal,
  }))
}

export { view as cartLinesToView }

export function createCartRepository(api: ApiClient): CartRepository {
  return {
    async get() {
      return mapCart(await api.get<ApiCart>('/cart/'))
    },

    async add(braceletId, quantity) {
      const response = await api.post<{
        cart: ApiCart
        clamped: boolean
        requested_quantity: number
      }>('/cart/items/', { bracelet: braceletId, quantity })
      return {
        cart: mapCart(response.cart),
        clamped: response.clamped,
        requestedQuantity: response.requested_quantity,
      } satisfies AddResult
    },

    async updateQuantity(itemId, quantity) {
      const response = await api.patch<{
        cart: ApiCart
        clamped: boolean
        requested_quantity: number
      }>(`/cart/items/${itemId}/`, { quantity })
      return {
        cart: mapCart(response.cart),
        clamped: response.clamped,
        requestedQuantity: response.requested_quantity,
      }
    },

    async remove(itemId) {
      return mapCart(await api.delete<ApiCart>(`/cart/items/${itemId}/`))
    },

    async clear() {
      return mapCart(await api.delete<ApiCart>('/cart/'))
    },

    async merge(items: MergeInput[]) {
      const response = await api.post<{
        added: MergeResult['added']
        skipped: MergeSkipped[]
        cart: ApiCart
      }>('/cart/merge/', { items })
      return {
        added: response.added,
        skipped: response.skipped,
        cart: mapCart(response.cart),
      }
    },
  }
}
