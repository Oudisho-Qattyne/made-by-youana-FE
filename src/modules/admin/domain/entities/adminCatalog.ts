export type AdminCategoryLanguage = 'en' | 'ar' | 'nl'

export interface AdminCategory {
  id: number
  slug: string
  image: string | null
  position: number
  names: Record<AdminCategoryLanguage, string>
  name: string
  isActive: boolean
  beadsCount: number
}

export interface AdminCategoryInput {
  nameEn: string
  nameAr: string
  nameNl: string
  position: number
  isActive: boolean
  imageFile: File | null
}

export interface AdminBead {
  id: number
  name: string
  categories: AdminCategory[]
  colorHex: string
  sizeMm: number
  price: number
  stock: number
  image: string | null
  isActive: boolean
}

export interface AdminBeadInput {
  name: string
  categoryIds: number[]
  colorHex: string
  sizeMm: number
  price: string
  stock: number
  isActive: boolean
  imageFile: File | null
}

export interface AdminBraceletImage {
  id: number
  image: string
  altText: string
  position: number
}

export interface AdminCompositionEntry {
  id: number
  position: number
  quantity: number
  bead: AdminBead
}

export interface AdminBraceletSummary {
  id: number
  name: string
  slug: string
  price: number
  stock: number
  coverImage: string | null
  isFeatured: boolean
  isActive: boolean
  ordering: number
  beadCount: number
}

export interface AdminBracelet extends AdminBraceletSummary {
  description: string
  images: AdminBraceletImage[]
  composition: AdminCompositionEntry[]
}

export interface CompositionInput {
  beadId: number
  position: number
  quantity: number
}

export interface AdminBraceletInput {
  name: string
  description: string
  price: string
  stock: number
  ordering: number
  isFeatured: boolean
  isActive: boolean
  coverImage: File | null
  images: File[]
  removeImageIds: number[]
  composition: CompositionInput[]
}

export interface AdminListQuery {
  search?: string
  page?: number
  pageSize?: number
}

export interface Paginated<T> {
  count: number
  results: T[]
}
