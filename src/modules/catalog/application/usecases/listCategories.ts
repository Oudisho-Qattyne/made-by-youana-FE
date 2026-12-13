import type { Category } from '../../domain/entities/bead'
import type { CatalogRepository } from '../../domain/repositories/CatalogRepository'

export function createListCategoriesUsecase(repository: CatalogRepository) {
  return {
    execute(): Promise<Category[]> {
      return repository.categories()
    },
  }
}
