import type {
  AdminOrderDetail,
  AdminOrderQuery,
  AdminOrderStatus,
  AdminOrderSummary,
  AdminWindow,
  AdminWindowInput,
  Paginated,
} from '../entities/adminOrders'

export interface AdminOrdersRepository {
  listOrders(query: AdminOrderQuery): Promise<Paginated<AdminOrderSummary>>
  getOrder(number: string): Promise<AdminOrderDetail>
  changeStatus(number: string, status: AdminOrderStatus): Promise<AdminOrderDetail>

  listWindows(query?: { page?: number }): Promise<Paginated<AdminWindow>>
  createWindow(input: AdminWindowInput): Promise<AdminWindow>
  updateWindow(id: number, input: AdminWindowInput): Promise<AdminWindow>
  deleteWindow(id: number): Promise<void>
}
