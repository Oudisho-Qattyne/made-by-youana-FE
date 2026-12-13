import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminCustomer,
  AdminCustomerAddress,
} from '../../domain/entities/adminCustomers'
import type { AdminOrderStatus, AdminOrderSummary } from '../../domain/entities/adminOrders'
import type {
  AdminCustomerPage,
  AdminCustomersRepository,
} from '../../domain/repositories/AdminCustomersRepository'

interface ApiCustomer {
  id: number
  name: string
  display_name: string
  email: string
  phone: string
  is_active: boolean
  date_joined: string
  order_count: number
  spent: string | null
  last_order_at: string | null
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

interface ApiOrderSummary {
  number: string
  status: string
  status_display: string
  subtotal: string
  delivery_fee: string
  total: string
  currency: string
  item_count: number
  item_names: string[]
  delivery_from: string | null
  delivery_to: string | null
  created_at: string
  customer: { id: number; email: string; display_name: string }
}

interface ApiProfile {
  customer: ApiCustomer
  addresses: ApiAddress[]
  orders: ApiOrderSummary[]
  stats: { order_count: number; spent: string | null; last_order_at: string | null }
}

const num = (value: string | null | undefined): number =>
  Number.parseFloat(value ?? '0') || 0

function mapCustomer(api: ApiCustomer): AdminCustomer {
  return {
    id: api.id,
    name: api.name,
    displayName: api.display_name,
    email: api.email,
    phone: api.phone,
    isActive: api.is_active,
    dateJoined: api.date_joined,
    orderCount: api.order_count ?? 0,
    spent: num(api.spent),
    lastOrderAt: api.last_order_at,
  }
}

function mapAddress(api: ApiAddress): AdminCustomerAddress {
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

function mapOrder(api: ApiOrderSummary): AdminOrderSummary {
  return {
    number: api.number,
    status: api.status as AdminOrderStatus,
    statusDisplay: api.status_display,
    subtotal: num(api.subtotal),
    deliveryFee: num(api.delivery_fee),
    total: num(api.total),
    itemCount: api.item_count,
    itemNames: api.item_names ?? [],
    createdAt: api.created_at,
    customer: {
      id: api.customer.id,
      email: api.customer.email,
      displayName: api.customer.display_name,
    },
    deliveryFrom: api.delivery_from,
    deliveryTo: api.delivery_to,
  }
}

export function createAdminCustomersRepository(
  api: ApiClient,
): AdminCustomersRepository {
  return {
    async list(query) {
      const response = await api.get<{ count: number; results: ApiCustomer[] }>(
        '/auth/admin/customers/',
        {
          query: {
            page: query.page ?? 1,
            search: query.search || undefined,
          },
        },
      )
      return {
        count: response.count,
        results: (response.results ?? []).map(mapCustomer),
      }
    },

    async profile(id) {
      const apiProfile = await api.get<ApiProfile>(`/auth/admin/customers/${id}/`)
      return {
        customer: mapCustomer(apiProfile.customer),
        addresses: (apiProfile.addresses ?? []).map(mapAddress),
        orders: (apiProfile.orders ?? []).map(mapOrder),
        stats: {
          orderCount: apiProfile.stats?.order_count ?? 0,
          spent: num(apiProfile.stats?.spent),
          lastOrderAt: apiProfile.stats?.last_order_at ?? null,
        },
      }
    },
  }
}

export type { AdminCustomerPage }
