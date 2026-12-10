export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'in_production'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface Address {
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

export interface AddressInput {
  label: string
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  notes: string
  isDefault: boolean
}

export interface DeliveryWindowOption {
  id: number
  startDate: string
  endDate: string
  capacity: number | null
  remaining: number | null
  note: string
}

export interface WindowRange {
  startDate: string
  endDate: string
  note: string
}

export interface CheckoutLine {
  id: number
  braceletId: number
  name: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface CheckoutCart {
  items: CheckoutLine[]
  itemCount: number
  subtotal: number
  deliveryFee: number
  total: number
}

export interface OrderItem {
  id: number
  name: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface OrderSummary {
  number: string
  status: OrderStatus
  statusDisplay: string
  subtotal: number
  deliveryFee: number
  total: number
  itemCount: number
  itemNames: string[]
  createdAt: string
  window: WindowRange | null
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[]
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  notes: string
  paymentMethod: 'cash_on_delivery'
}

export interface PlaceOrderInput {
  addressId: number
  windowId: number
  notes: string
}
