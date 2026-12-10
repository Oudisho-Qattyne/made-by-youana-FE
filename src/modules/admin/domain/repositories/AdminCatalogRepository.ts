import type {
  AdminBead,
  AdminBeadInput,
  AdminBracelet,
  AdminBraceletInput,
  AdminBraceletSummary,
  AdminListQuery,
  Paginated,
} from '../entities/adminCatalog'

/** Back-office interface. The Django implementation lives in infrastructure. */
export interface AdminCatalogRepository {
  listBeads(query: AdminListQuery): Promise<Paginated<AdminBead>>
  createBead(input: AdminBeadInput): Promise<AdminBead>
  updateBead(id: number, input: AdminBeadInput): Promise<AdminBead>
  deleteBead(id: number): Promise<void>

  listBracelets(query: AdminListQuery): Promise<Paginated<AdminBraceletSummary>>
  getBracelet(id: number): Promise<AdminBracelet>
  createBracelet(input: AdminBraceletInput): Promise<AdminBracelet>
  updateBracelet(id: number, input: AdminBraceletInput): Promise<AdminBracelet>
  deleteBracelet(id: number): Promise<void>
}
