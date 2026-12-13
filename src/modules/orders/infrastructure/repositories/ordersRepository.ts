import type { ApiClient } from '@core/infrastructure/api'

import type {
  Address,
  AddressInput,
  CheckoutCart,
  OrderDetail,
  OrderItem,
  OrderStatus,
  OrderSummary,
  PlaceOrderInput,
} from '../../domain/entities/order'
import type { DesignQuote, OrdersRepository } from '../../domain/repositories/OrdersRepository'

interface ApiAddress {
  id: number
  label: string
  full_name: string
  phone: string
  street: string
  city: string
  postal_code: string
  latitude: string | null
  longitude: string | null
  notes: string
  is_default: boolean
}

interface ApiCheckoutCart {
  items: {
    id: number
    bracelet: { id: number; name: string; price: string }
    quantity: number
    line_total: string
  }[]
  item_count: number
  subtotal: string
  delivery_fee: string
  total: string
}

interface ApiOrderItem {
  id: number
  name: string
  unit_price: string
  quantity: number
  line_total: string
}

interface ApiOrderSummary {
  number: string
  status: OrderStatus
  status_display: string
  subtotal: string
  delivery_fee: string
  total: string
  item_count: number
  item_names: string[]
  delivery_from: string | null
  delivery_to: string | null
  created_at: string
}

interface ApiOrderDetail extends ApiOrderSummary {
  items: ApiOrderItem[]
  full_name: string
  phone: string
  street: string
  city: string
  postal_code: string
  delivery_latitude: string | null
  delivery_longitude: string | null
  notes: string
  payment_method: 'cash_on_delivery'
}

function num(value: string): number {
  return Number.parseFloat(value)
}

function numOrNull(value: string | null | undefined): number | null {
  return value === null || value === undefined ? null : Number.parseFloat(value)
}

function roundCoordinate(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) return null
  return Math.round(value * 1e6) / 1e6
}

function mapAddress(api: ApiAddress): Address {
  return {
    id: api.id,
    label: api.label,
    fullName: api.full_name,
    phone: api.phone,
    street: api.street,
    city: api.city,
    postalCode: api.postal_code,
    latitude: numOrNull(api.latitude),
    longitude: numOrNull(api.longitude),
    notes: api.notes,
    isDefault: api.is_default,
  }
}

function mapItem(api: ApiOrderItem): OrderItem {
  return {
    id: api.id,
    name: api.name,
    unitPrice: num(api.unit_price),
    quantity: api.quantity,
    lineTotal: num(api.line_total),
  }
}

function mapSummary(api: ApiOrderSummary): OrderSummary {
  return {
    number: api.number,
    status: api.status,
    statusDisplay: api.status_display,
    subtotal: num(api.subtotal),
    deliveryFee: num(api.delivery_fee),
    total: num(api.total),
    itemCount: api.item_count,
    itemNames: api.item_names ?? [],
    createdAt: api.created_at,
    deliveryFrom: api.delivery_from,
    deliveryTo: api.delivery_to,
  }
}

function mapDetail(api: ApiOrderDetail): OrderDetail {
  return {
    ...mapSummary(api),
    items: api.items.map(mapItem),
    fullName: api.full_name,
    phone: api.phone,
    street: api.street,
    city: api.city,
    postalCode: api.postal_code,
    deliveryLatitude: numOrNull(api.delivery_latitude),
    deliveryLongitude: numOrNull(api.delivery_longitude),
    notes: api.notes,
    paymentMethod: api.payment_method,
  }
}

function mapCart(api: ApiCheckoutCart): CheckoutCart {
  return {
    items: api.items.map((item) => ({
      id: item.id,
      braceletId: item.bracelet.id,
      name: item.bracelet.name,
      quantity: item.quantity,
      unitPrice: num(item.bracelet.price),
      lineTotal: num(item.line_total),
    })),
    itemCount: api.item_count,
    subtotal: num(api.subtotal),
    deliveryFee: num(api.delivery_fee),
    total: num(api.total),
  }
}

export function createOrdersRepository(api: ApiClient): OrdersRepository {
  return {
    async cart() {
      return mapCart(await api.get<ApiCheckoutCart>('/cart/'))
    },

    async designQuote(id: number): Promise<DesignQuote> {
      const design = await api.get<{
        id: number
        name: string
        total_price: string
        bead_count: number
      }>(`/designer/designs/${id}/`)
      return {
        id: design.id,
        name: design.name,
        totalPrice: num(design.total_price),
        beadCount: design.bead_count,
      }
    },

    async addresses() {
      return (await api.get<ApiAddress[]>('/orders/addresses/')).map(mapAddress)
    },

    async createAddress(input: AddressInput) {
      return mapAddress(
        await api.post<ApiAddress>('/orders/addresses/', {
          label: input.label,
          full_name: input.fullName,
          phone: input.phone,
          street: input.street,
          city: input.city,
          postal_code: input.postalCode,
          // The server stores six decimals; round here so a map pin fits.
          latitude: roundCoordinate(input.latitude),
          longitude: roundCoordinate(input.longitude),
          notes: input.notes,
          is_default: input.isDefault,
        }),
      )
    },

    async place(input: PlaceOrderInput) {
      return mapDetail(
        await api.post<ApiOrderDetail>('/orders/', {
          address: input.addressId,
          notes: input.notes,
          design: input.designId ?? null,
        }),
      )
    },

    async list() {
      const response = await api.get<{
        count: number
        results: ApiOrderSummary[]
      }>('/orders/', { query: { page_size: 50 } })
      return response.results.map(mapSummary)
    },

    async detail(number: string) {
      return mapDetail(
        await api.get<ApiOrderDetail>(`/orders/${encodeURIComponent(number)}/`),
      )
    },
  }
}
