import type { Bead, Category } from '../entities/bead'
import type { Bracelet, BraceletSummary } from '../entities/bracelet'

export interface BraceletListQuery {
  featured?: boolean
  search?: string
  ordering?: string
  page?: number
}

export interface Paginated<T> {
  count: number
  results: T[]
}

/** Public storefront reads. No auth, no writes. */
export interface CatalogRepository {
  bracelets(query: BraceletListQuery): Promise<Paginated<BraceletSummary>>
  bracelet(slug: string): Promise<Bracelet>
  beads(): Promise<Bead[]>
  categories(): Promise<Category[]>
}
