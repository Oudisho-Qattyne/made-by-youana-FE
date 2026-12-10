import type {
  Address,
  AddressInput,
  CheckoutCart,
  DeliveryWindowOption,
  OrderDetail,
  OrderSummary,
  PlaceOrderInput,
} from '../entities/order'

export interface OrdersRepository {
  cart(): Promise<CheckoutCart>
  addresses(): Promise<Address[]>
  createAddress(input: AddressInput): Promise<Address>
  windows(): Promise<DeliveryWindowOption[]>
  place(input: PlaceOrderInput): Promise<OrderDetail>
  list(): Promise<OrderSummary[]>
  detail(number: string): Promise<OrderDetail>
}
