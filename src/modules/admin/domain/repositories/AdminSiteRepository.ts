import type { AdminSiteInput, AdminSiteSettings } from '../entities/adminSite'

export interface AdminSiteRepository {
  get(): Promise<AdminSiteSettings>
  update(input: AdminSiteInput): Promise<AdminSiteSettings>
}
