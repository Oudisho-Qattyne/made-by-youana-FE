import type {
  Address,
  AddressInput,
  CheckoutCart,
  OrderDetail,
  OrderSummary,
  PlaceOrderInput,
} from '../entities/order'

/** The one line a custom design adds to a checkout. */
export interface DesignQuote {
  id: number
  name: string
  totalPrice: number
  beadCount: number
}

export interface OrdersRepository {
  cart(): Promise<CheckoutCart>
  designQuote(id: number): Promise<DesignQuote>
  addresses(): Promise<Address[]>
  createAddress(input: AddressInput): Promise<Address>
  place(input: PlaceOrderInput): Promise<OrderDetail>
  list(): Promise<OrderSummary[]>
  detail(number: string): Promise<OrderDetail>
}
