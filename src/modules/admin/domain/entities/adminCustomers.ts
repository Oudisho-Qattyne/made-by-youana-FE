import type { AdminOrderSummary } from './adminOrders'

/** One row in the owner's customer book. */
export interface AdminCustomer {
  id: number
  name: string
  displayName: string
  email: string
  phone: string
  isActive: boolean
  dateJoined: string
  orderCount: number
  spent: number
  lastOrderAt: string | null
}

export interface AdminCustomerAddress {
  id: number
  label: string
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  notes: string
  isDefault: boolean
}

export interface AdminCustomerStats {
  orderCount: number
  spent: number
  lastOrderAt: string | null
}

export interface AdminCustomerProfile {
  customer: AdminCustomer
  addresses: AdminCustomerAddress[]
  orders: AdminOrderSummary[]
  stats: AdminCustomerStats
}

export interface AdminCustomerQuery {
  search?: string
  page?: number
}
