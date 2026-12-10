import type { Bead } from '../../domain/entities/bead'
import type { CatalogRepository } from '../../domain/repositories/CatalogRepository'

export interface ListBeadsUsecase {
  execute(): Promise<Bead[]>
}

export function createListBeadsUsecase(
  repository: CatalogRepository,
): ListBeadsUsecase {
  return {
    execute: () => repository.beads(),
  }
}
