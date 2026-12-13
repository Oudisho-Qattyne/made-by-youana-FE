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
  deliveryFrom: string | null
  deliveryTo: string | null
}

export interface AdminOrderDesign {
  id: number
  name: string
  beadNames: string[]
  totalPrice: number
}

export interface AdminOrderDetail extends AdminOrderSummary {
  design: AdminOrderDesign | null
  items: AdminOrderItem[]
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  deliveryLatitude: number | null
  deliveryLongitude: number | null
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

export interface AdminDeliveryInput {
  deliveryFrom: string | null
  deliveryTo: string | null
}

export interface Paginated<T> {
  count: number
  results: T[]
}
