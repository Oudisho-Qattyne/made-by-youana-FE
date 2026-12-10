export type AdminOrderStatus =
  | 'pending'
  | 'confirmed'
  | 'in_production'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface AdminOrderCustomer {
  id: number
  email: string
  displayName: string
}

export interface AdminOrderWindow {
  startDate: string
  endDate: string
  note: string
}

export interface AdminOrderItem {
  id: number
  name: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface AdminOrderSummary {
  number: string
  status: AdminOrderStatus
  statusDisplay: string
  subtotal: number
  deliveryFee: number
  total: number
  itemCount: number
  itemNames: string[]
  createdAt: string
  customer: AdminOrderCustomer
  window: AdminOrderWindow | null
}

export interface AdminOrderDetail extends AdminOrderSummary {
  items: AdminOrderItem[]
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  notes: string
  paymentMethod: 'cash_on_delivery'
  stockCommitted: boolean
  allowedTransitions: AdminOrderStatus[]
}

export interface AdminOrderQuery {
  status?: string
  search?: string
  page?: number
}

export interface AdminWindow {
  id: number
  startDate: string
  endDate: string
  capacity: number | null
  remaining: number | null
  ordersCount: number
  isActive: boolean
  note: string
}

export interface AdminWindowInput {
  startDate: string
  endDate: string
  capacity: number | null
  isActive: boolean
  note: string
}

export interface Paginated<T> {
  count: number
  results: T[]
}
