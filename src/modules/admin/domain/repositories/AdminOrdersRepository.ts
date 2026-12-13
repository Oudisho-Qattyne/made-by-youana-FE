import type {
  AdminDeliveryInput,
  AdminOrderDetail,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminOrderSummary,
  Paginated,
} from '../entities/adminOrders'

export interface AdminOrdersRepository {
  listOrders(query: AdminOrderQuery): Promise<Paginated<AdminOrderSummary>>
  getOrder(number: string): Promise<AdminOrderDetail>
  changeStatus(number: string, status: AdminOrderStatus): Promise<AdminOrderDetail>
  setDelivery(
    number: string,
    input: AdminDeliveryInput,
  ): Promise<AdminOrderDetail>
}
