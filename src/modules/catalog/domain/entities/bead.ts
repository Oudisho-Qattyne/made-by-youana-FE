export type BeadType = 'round' | 'faceted' | 'oval' | 'cube' | 'star' | 'heart'

/** One loose bead — the unit the designer places on the string. */
export interface Bead {
  id: number
  name: string
  beadType: BeadType
  colorHex: string
  sizeMm: number
  price: number
  stock: number
  image: string | null
  isActive: boolean
}
