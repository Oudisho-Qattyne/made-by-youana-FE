import type {
  AdminCustomer,
  AdminCustomerProfile,
  AdminCustomerQuery,
} from '../entities/adminCustomers'

export interface AdminCustomerPage {
  count: number
  results: AdminCustomer[]
}

export interface AdminCustomersRepository {
  list(query: AdminCustomerQuery): Promise<AdminCustomerPage>
  profile(id: number): Promise<AdminCustomerProfile>
}
