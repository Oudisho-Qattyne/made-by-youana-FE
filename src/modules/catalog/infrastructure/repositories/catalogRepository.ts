import type { ApiClient } from '@core/infrastructure/api'

import type { Bead, Category, CategoryLanguage } from '../../domain/entities/bead'
import type {
  Bracelet,
  BraceletImage,
  BraceletSummary,
  CompositionEntry,
} from '../../domain/entities/bracelet'
import type {
  BraceletListQuery,
  CatalogRepository,
  Paginated,
} from '../../domain/repositories/CatalogRepository'

interface ApiCategory {
  id: number
  slug: string
  image: string | null
  position: number
  names: Record<CategoryLanguage, string>
  name: string
  beads_count?: number
}

interface ApiBead {
  id: number
  name: string
  categories: ApiCategory[]
  color_hex: string
  size_mm: string
  price: string
  stock: number
  image: string | null
  is_active: boolean
}

interface ApiBraceletSummary {
  id: number
  name: string
  slug: string
  price: string
  stock: number
  cover_image: string | null
  is_featured: boolean
  ordering: number
  bead_count: number
}

interface ApiBraceletImage {
  id: number
  image: string
  alt_text: string
  position: number
}

interface ApiCompositionEntry {
  id: number
  position: number
  quantity: number
  bead: ApiBead
}

interface ApiBraceletDetail extends ApiBraceletSummary {
  description: string
  images: ApiBraceletImage[]
  composition: ApiCompositionEntry[]
  is_active: boolean
  created_at: string
}

export function mapCategory(api: ApiCategory): Category {
  return {
    id: api.id,
    slug: api.slug,
    image: api.image,
    position: api.position,
    names: api.names,
    name: api.name,
    beadsCount: api.beads_count,
  }
}

export function mapBead(api: ApiBead): Bead {
  return {
    id: api.id,
    name: api.name,
    categories: (api.categories ?? []).map(mapCategory),
    colorHex: api.color_hex,
    sizeMm: Number.parseFloat(api.size_mm),
    price: Number.parseFloat(api.price),
    stock: api.stock,
    image: api.image,
    isActive: api.is_active,
  }
}

export function mapBraceletSummary(api: ApiBraceletSummary): BraceletSummary {
  return {
    id: api.id,
    name: api.name,
    slug: api.slug,
    price: Number.parseFloat(api.price),
    stock: api.stock,
    coverImage: api.cover_image,
    isFeatured: api.is_featured,
    ordering: api.ordering,
    beadCount: api.bead_count,
  }
}

function mapImage(api: ApiBraceletImage): BraceletImage {
  return {
    id: api.id,
    image: api.image,
    altText: api.alt_text,
    position: api.position,
  }
}

function mapComposition(api: ApiCompositionEntry): CompositionEntry {
  return {
    id: api.id,
    position: api.position,
    quantity: api.quantity,
    bead: mapBead(api.bead),
  }
}

function mapBracelet(api: ApiBraceletDetail): Bracelet {
  return {
    ...mapBraceletSummary(api),
    description: api.description,
    images: api.images.map(mapImage),
    composition: api.composition.map(mapComposition),
    isActive: api.is_active,
    createdAt: api.created_at,
  }
}

export function createCatalogRepository(api: ApiClient): CatalogRepository {
  return {
    async bracelets(query: BraceletListQuery) {
      const response = await api.get<{
        count: number
        results: ApiBraceletSummary[]
      }>('/catalog/bracelets/', {
        query: {
          is_featured: query.featured ? 'true' : undefined,
          search: query.search?.trim() || undefined,
          ordering: query.ordering || undefined,
          page: query.page,
        },
      })
      return {
        count: response.count,
        results: response.results.map(mapBraceletSummary),
      } satisfies Paginated<BraceletSummary>
    },

    async bracelet(slug: string) {
      const response = await api.get<ApiBraceletDetail>(
        `/catalog/bracelets/${encodeURIComponent(slug)}/`,
      )
      return mapBracelet(response)
    },

    async beads() {
      const response = await api.get<{
        count: number
        results: ApiBead[]
      }>('/catalog/beads/', { query: { page_size: 100 } })
      return response.results.map(mapBead)
    },

    async categories() {
      const response = await api.get<ApiCategory[]>('/catalog/categories/')
      return response.map(mapCategory)
    },
  }
}
