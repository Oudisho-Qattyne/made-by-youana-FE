import type { ApiClient } from '@core/infrastructure/api'

import type {
  Address,
  AddressInput,
  CheckoutCart,
  DeliveryWindowOption,
  OrderDetail,
  OrderItem,
  OrderStatus,
  OrderSummary,
  PlaceOrderInput,
} from '../../domain/entities/order'
import type { OrdersRepository } from '../../domain/repositories/OrdersRepository'

interface ApiWindow {
  id: number
  start_date: string
  end_date: string
  capacity: number | null
  remaining: number | null
  note: string
}

interface ApiAddress {
  id: number
  label: string
  full_name: string
  phone: string
  street: string
  city: string
  postal_code: string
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
  // The list serializer sends the window id; the detail serializer sends both
  // the id and a nested `window`.
  delivery_window: number | ApiWindow | null
  created_at: string
}

interface ApiOrderDetail extends ApiOrderSummary {
  items: ApiOrderItem[]
  window: ApiWindow
  full_name: string
  phone: string
  street: string
  city: string
  postal_code: string
  notes: string
  payment_method: 'cash_on_delivery'
}

function num(value: string): number {
  return Number.parseFloat(value)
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
    notes: api.notes,
    isDefault: api.is_default,
  }
}

function mapWindow(api: ApiWindow): DeliveryWindowOption {
  return {
    id: api.id,
    startDate: api.start_date,
    endDate: api.end_date,
    capacity: api.capacity,
    remaining: api.remaining,
    note: api.note,
  }
}

function range(api: ApiWindow) {
  return { startDate: api.start_date, endDate: api.end_date, note: api.note }
}

function mapRange(api: number | ApiWindow | null | undefined) {
  return api && typeof api === 'object' ? range(api) : null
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
    window: mapRange(api.delivery_window),
  }
}

function mapDetail(api: ApiOrderDetail): OrderDetail {
  return {
    ...mapSummary(api),
    window: api.window ? range(api.window) : null,
    items: api.items.map(mapItem),
    fullName: api.full_name,
    phone: api.phone,
    street: api.street,
    city: api.city,
    postalCode: api.postal_code,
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
          notes: input.notes,
          is_default: input.isDefault,
        }),
      )
    },

    async windows() {
      return (await api.get<ApiWindow[]>('/orders/delivery-windows/')).map(
        mapWindow,
      )
    },

    async place(input: PlaceOrderInput) {
      return mapDetail(
        await api.post<ApiOrderDetail>('/orders/', {
          address: input.addressId,
          delivery_window: input.windowId,
          notes: input.notes,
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
