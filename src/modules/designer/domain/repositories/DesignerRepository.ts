import type { Design, DesignerBead, DesignerSettings } from '../entities/design'

export interface SaveDesignInput {
  id?: number
  name: string
  beadIds: number[]
}

/** Reads for the designer page and the customer's saved designs. */
export interface DesignerRepository {
  settings(): Promise<DesignerSettings>
  beads(): Promise<DesignerBead[]>
  designs(): Promise<Design[]>
  design(id: number): Promise<Design>
  save(input: SaveDesignInput): Promise<Design>
  remove(id: number): Promise<void>
}
