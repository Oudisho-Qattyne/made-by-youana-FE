import type { Bead } from './bead'

export interface BraceletImage {
  id: number
  image: string
  altText: string
  position: number
}

export interface CompositionEntry {
  id: number
  position: number
  quantity: number
  bead: Bead
}

export interface BraceletSummary {
  id: number
  name: string
  slug: string
  price: number
  stock: number
  coverImage: string | null
  isFeatured: boolean
  ordering: number
  beadCount: number
}

/** A finished piece, with everything the detail page and designer read. */
export interface Bracelet extends BraceletSummary {
  description: string
  images: BraceletImage[]
  composition: CompositionEntry[]
  isActive: boolean
  createdAt: string
}
