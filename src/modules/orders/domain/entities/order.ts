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
  latitude: number | null
  longitude: number | null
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
  latitude?: number | null
  longitude?: number | null
  notes: string
  isDefault: boolean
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
  deliveryFrom: string | null
  deliveryTo: string | null
}

export interface OrderDetail extends OrderSummary {
  items: OrderItem[]
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
  deliveryLatitude: number | null
  deliveryLongitude: number | null
  notes: string
  paymentMethod: 'cash_on_delivery'
}

export interface PlaceOrderInput {
  addressId: number
  notes: string
  /** A custom bracelet from the designer; the cart is then not used. */
  designId?: number
}
