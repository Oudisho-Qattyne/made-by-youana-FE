import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminOrderCustomer,
  AdminOrderDetail,
  AdminOrderItem,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminOrderSummary,
  AdminOrderWindow,
  AdminWindow,
  AdminWindowInput,
  Paginated,
} from '../../domain/entities/adminOrders'
import type { AdminOrdersRepository } from '../../domain/repositories/AdminOrdersRepository'

interface ApiWindow {
  id: number
  start_date: string
  end_date: string
  capacity: number | null
  remaining: number | null
  orders_count: number
  is_active: boolean
  note: string
}

interface ApiOrderWindow {
  start_date: string
  end_date: string
  note: string
}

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
  // The queue sends a window id; the detail sends an id plus `window`.
  delivery_window: number | ApiOrderWindow | null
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
  stock_committed: boolean
  allowed_transitions: AdminOrderStatus[]
}

function num(value: string): number {
  return Number.parseFloat(value)
}

function mapCustomer(api: ApiCustomer): AdminOrderCustomer {
  return {
    id: api.id,
    email: api.email,
    displayName: api.display_name,
  }
}

function mapRange(
  api: number | ApiOrderWindow | null | undefined,
): AdminOrderWindow | null {
  if (!api || typeof api !== 'object') return null
  return {
    startDate: api.start_date,
    endDate: api.end_date,
    note: api.note,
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
    window: mapRange(api.delivery_window),
  }
}

function mapDetail(api: ApiOrderDetail): AdminOrderDetail {
  return {
    ...mapSummary(api),
    window: mapRange(api.window),
    items: api.items.map(mapItem),
    fullName: api.full_name,
    phone: api.phone,
    street: api.street,
    city: api.city,
    postalCode: api.postal_code,
    notes: api.notes,
    paymentMethod: api.payment_method,
    stockCommitted: api.stock_committed,
    allowedTransitions: api.allowed_transitions ?? [],
  }
}

function mapWindow(api: ApiWindow): AdminWindow {
  return {
    id: api.id,
    startDate: api.start_date,
    endDate: api.end_date,
    capacity: api.capacity,
    remaining: api.remaining,
    ordersCount: api.orders_count,
    isActive: api.is_active,
    note: api.note,
  }
}

function windowBody(input: AdminWindowInput) {
  return {
    start_date: input.startDate,
    end_date: input.endDate,
    capacity: input.capacity,
    is_active: input.isActive,
    note: input.note,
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

    async listWindows(query = {}) {
      const response = await api.get<{
        count: number
        results: ApiWindow[]
      }>('/orders/admin/windows/', {
        query: { page: query.page, page_size: 100 },
      })
      return { count: response.count, results: response.results.map(mapWindow) }
    },

    async createWindow(input) {
      return mapWindow(
        await api.post<ApiWindow>('/orders/admin/windows/', windowBody(input)),
      )
    },

    async updateWindow(id, input) {
      return mapWindow(
        await api.patch<ApiWindow>(
          `/orders/admin/windows/${id}/`,
          windowBody(input),
        ),
      )
    },

    async deleteWindow(id) {
      await api.delete(`/orders/admin/windows/${id}/`)
    },
  }
}

export type { Paginated }
