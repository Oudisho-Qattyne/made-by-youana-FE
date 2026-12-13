import type { ApiClient } from '@core/infrastructure/api'

import type {
  Design,
  DesignerBead,
  DesignerCategory,
  DesignerSettings,
} from '../../domain/entities/design'
import type {
  DesignerRepository,
  SaveDesignInput,
} from '../../domain/repositories/DesignerRepository'

interface ApiCategory {
  id: number
  slug: string
  names: Record<string, string>
  name: string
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
}

interface ApiDesignerSettings {
  base_price: string
  min_beads: number
  max_beads: number
  currency: string
}

interface ApiDesign {
  id: number
  name: string
  bead_ids: number[]
  beads: ApiBead[]
  bead_count: number
  base_price: string
  total_price: string
  currency: string
  ordered_at: string | null
  created_at: string
  updated_at: string
}

function mapCategory(api: ApiCategory): DesignerCategory {
  return { id: api.id, slug: api.slug, names: api.names, name: api.name }
}

export function mapDesignerBead(api: ApiBead): DesignerBead {
  return {
    id: api.id,
    name: api.name,
    categories: (api.categories ?? []).map(mapCategory),
    colorHex: api.color_hex,
    sizeMm: Number.parseFloat(api.size_mm),
    price: Number.parseFloat(api.price),
    stock: api.stock,
    image: api.image,
  }
}

function mapSettings(api: ApiDesignerSettings): DesignerSettings {
  return {
    basePrice: Number.parseFloat(api.base_price),
    minBeads: api.min_beads,
    maxBeads: api.max_beads,
    currency: api.currency,
  }
}

function mapDesign(api: ApiDesign): Design {
  return {
    id: api.id,
    name: api.name,
    beadIds: api.bead_ids ?? [],
    beads: (api.beads ?? []).map(mapDesignerBead),
    beadCount: api.bead_count ?? (api.bead_ids ?? []).length,
    basePrice: Number.parseFloat(api.base_price),
    totalPrice: Number.parseFloat(api.total_price),
    currency: api.currency,
    orderedAt: api.ordered_at,
    createdAt: api.created_at,
    updatedAt: api.updated_at,
  }
}

export function createDesignerRepository(api: ApiClient): DesignerRepository {
  return {
    async settings() {
      return mapSettings(await api.get<ApiDesignerSettings>('/designer/settings/'))
    },

    async beads() {
      const response = await api.get<ApiBead[]>('/designer/beads/')
      return response.map(mapDesignerBead)
    },

    async designs() {
      const response = await api.get<{ results?: ApiDesign[] } | ApiDesign[]>(
        '/designer/designs/',
        { query: { page_size: 50 } },
      )
      const list = Array.isArray(response) ? response : (response.results ?? [])
      return list.map(mapDesign)
    },

    async design(id: number) {
      return mapDesign(await api.get<ApiDesign>(`/designer/designs/${id}/`))
    },

    async save(input: SaveDesignInput) {
      const body = { name: input.name, bead_ids: input.beadIds }
      const response = input.id
        ? await api.patch<ApiDesign>(`/designer/designs/${input.id}/`, body)
        : await api.post<ApiDesign>('/designer/designs/', body)
      return mapDesign(response)
    },

    async remove(id: number) {
      await api.delete<void>(`/designer/designs/${id}/`)
    },
  }
}
