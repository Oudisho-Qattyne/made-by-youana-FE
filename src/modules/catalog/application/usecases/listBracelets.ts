import type { BraceletSummary } from '../../domain/entities/bracelet'
import type {
  BraceletListQuery,
  CatalogRepository,
  Paginated,
} from '../../domain/repositories/CatalogRepository'

export interface ListBraceletsUsecase {
  execute(query: BraceletListQuery): Promise<Paginated<BraceletSummary>>
}

export function createListBraceletsUsecase(
  repository: CatalogRepository,
): ListBraceletsUsecase {
  return {
    execute: (query) => repository.bracelets(query),
  }
}
