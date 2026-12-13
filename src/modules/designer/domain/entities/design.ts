export interface DesignerCategory {
  id: number
  slug: string
  names: Record<string, string>
  name: string
}

/** The parts of a bead the designer needs. The module owns this shape. */
export interface DesignerBead {
  id: number
  name: string
  categories: DesignerCategory[]
  colorHex: string
  sizeMm: number
  price: number
  stock: number
  image: string | null
}

/** The designer rules the owner sets in Settings. */
export interface DesignerSettings {
  basePrice: number
  minBeads: number
  maxBeads: number
  currency: string
}

/** A saved custom bracelet: the beads in ring order, and its price. */
export interface Design {
  id: number
  name: string
  beadIds: number[]
  beads: DesignerBead[]
  beadCount: number
  basePrice: number
  totalPrice: number
  currency: string
  orderedAt: string | null
  createdAt: string
  updatedAt: string
}

/** One bead on the working ring. `key` lets the same bead appear twice. */
export interface RingBead {
  key: number
  bead: DesignerBead
}

/** The shape name in the current language, with English as the fallback. */
export function categoryLabel(
  category: DesignerCategory,
  language: string,
): string {
  return category.names?.[language] || category.names?.en || category.name
}
