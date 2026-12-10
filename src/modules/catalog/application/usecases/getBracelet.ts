import type { Bracelet } from '../../domain/entities/bracelet'
import type { CatalogRepository } from '../../domain/repositories/CatalogRepository'

export interface GetBraceletUsecase {
  execute(slug: string): Promise<Bracelet>
}

export function createGetBraceletUsecase(
  repository: CatalogRepository,
): GetBraceletUsecase {
  return {
    execute: (slug) => repository.bracelet(slug),
  }
}
