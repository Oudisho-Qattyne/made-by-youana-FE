import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminDeliveryInput,
  AdminOrderCustomer,
  AdminOrderDetail,
  AdminOrderItem,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminOrderSummary,
  Paginated,
} from '../../domain/entities/adminOrders'
import type { AdminOrdersRepository } from '../../domain/repositories/AdminOrdersRepository'

interface ApiCustomer {
  id: number
  email: string
  display_name: string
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
  status: AdminOrderStatus
  status_display: string
  subtotal: string
  delivery_fee: string
  total: string
  item_count: number
  item_names: string[]
  created_at: string
  customer: ApiCustomer
  delivery_from: string | null
  delivery_to: string | null
}

interface ApiDesign {
  id: number
  name: string
  beads: { id: number; name: string }[]
  total_price: string
}

interface ApiOrderDetail extends ApiOrderSummary {
  items: ApiOrderItem[]
  design: ApiDesign | null
  full_name: string
  phone: string
  street: string
  city: string
  postal_code: string
  delivery_latitude: string | null
  delivery_longitude: string | null
  notes: string
  payment_method: 'cash_on_delivery'
  stock_committed: boolean
  allowed_transitions: AdminOrderStatus[]
}

function num(value: string): number {
  return Number.parseFloat(value)
}

function numOrNull(value: string | null | undefined): number | null {
  return value === null || value === undefined ? null : Number.parseFloat(value)
}

function mapCustomer(api: ApiCustomer): AdminOrderCustomer {
  return {
    id: api.id,
    email: api.email,
    displayName: api.display_name,
  }
}

function mapItem(api: ApiOrderItem): AdminOrderItem {
  return {
    id: api.id,
    name: api.name,
    unitPrice: num(api.unit_price),
    quantity: api.quantity,
    lineTotal: num(api.line_total),
  }
}

function mapSummary(api: ApiOrderSummary): AdminOrderSummary {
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
    customer: mapCustomer(api.customer),
    deliveryFrom: api.delivery_from,
    deliveryTo: api.delivery_to,
  }
}

function mapDetail(api: ApiOrderDetail): AdminOrderDetail {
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
    design: api.design
      ? {
          id: api.design.id,
          name: api.design.name,
          beadNames: (api.design.beads ?? []).map((bead) => bead.name),
          totalPrice: num(api.design.total_price),
        }
      : null,
    stockCommitted: api.stock_committed,
    allowedTransitions: api.allowed_transitions ?? [],
  }
}

export function createAdminOrdersRepository(
  api: ApiClient,
): AdminOrdersRepository {
  return {
    async listOrders(query: AdminOrderQuery) {
      const response = await api.get<{
        count: number
        results: ApiOrderSummary[]
      }>('/orders/', {
        query: {
          status: query.status || undefined,
          search: query.search?.trim() || undefined,
          page: query.page,
        },
      })
      return { count: response.count, results: response.results.map(mapSummary) }
    },

    async getOrder(number: string) {
      return mapDetail(
        await api.get<ApiOrderDetail>(`/orders/${encodeURIComponent(number)}/`),
      )
    },

    async changeStatus(number, status) {
      return mapDetail(
        await api.post<ApiOrderDetail>(
          `/orders/${encodeURIComponent(number)}/status/`,
          { status },
        ),
      )
    },

    async setDelivery(number, input: AdminDeliveryInput) {
      return mapDetail(
        await api.patch<ApiOrderDetail>(
          `/orders/${encodeURIComponent(number)}/delivery/`,
          {
            delivery_from: input.deliveryFrom,
            delivery_to: input.deliveryTo,
          },
        ),
      )
    },
  }
}

export type { Paginated }
