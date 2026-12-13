export type CategoryLanguage = 'en' | 'ar' | 'nl'

/** A bead shape the owner manages, with a name in each shop language. */
export interface Category {
  id: number
  slug: string
  image: string | null
  position: number
  names: Record<CategoryLanguage, string>
  name: string
  beadsCount?: number
}

/** The name for one language, with English as the fallback. */
export function categoryName(
  category: Category,
  language: CategoryLanguage,
): string {
  return category.names?.[language] || category.names?.en || category.name
}

/** One loose bead — the unit the designer places on the string. */
export interface Bead {
  id: number
  name: string
  categories: Category[]
  colorHex: string
  sizeMm: number
  price: number
  stock: number
  image: string | null
  isActive: boolean
}
