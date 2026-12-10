import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminBead,
  AdminBeadInput,
  AdminBracelet,
  AdminBraceletInput,
  AdminBeadType,
  AdminBraceletSummary,
  AdminCompositionEntry,
  AdminListQuery,
  Paginated,
} from '../../domain/entities/adminCatalog'
import type { AdminCatalogRepository } from '../../domain/repositories/AdminCatalogRepository'

interface ApiBead {
  id: number
  name: string
  bead_type: AdminBeadType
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
  is_active: boolean
  ordering: number
  bead_count: number
}

interface ApiBraceletDetail extends ApiBraceletSummary {
  description: string
  images: { id: number; image: string; alt_text: string; position: number }[]
  composition: {
    id: number
    position: number
    quantity: number
    bead: ApiBead
  }[]
}

function mapBead(api: ApiBead): AdminBead {
  return {
    id: api.id,
    name: api.name,
    beadType: api.bead_type,
    colorHex: api.color_hex,
    sizeMm: Number.parseFloat(api.size_mm),
    price: Number.parseFloat(api.price),
    stock: api.stock,
    image: api.image,
    isActive: api.is_active,
  }
}

function mapSummary(api: ApiBraceletSummary): AdminBraceletSummary {
  return {
    id: api.id,
    name: api.name,
    slug: api.slug,
    price: Number.parseFloat(api.price),
    stock: api.stock,
    coverImage: api.cover_image,
    isFeatured: api.is_featured,
    isActive: api.is_active,
    ordering: api.ordering,
    beadCount: api.bead_count,
  }
}

function mapComposition(api: ApiBraceletDetail['composition'][number]): AdminCompositionEntry {
  return {
    id: api.id,
    position: api.position,
    quantity: api.quantity,
    bead: mapBead(api.bead),
  }
}

function mapDetail(api: ApiBraceletDetail): AdminBracelet {
  return {
    ...mapSummary(api),
    description: api.description,
    images: api.images.map((image) => ({
      id: image.id,
      image: image.image,
      altText: image.alt_text,
      position: image.position,
    })),
    composition: api.composition.map(mapComposition),
  }
}

function appendBead(form: FormData, input: AdminBeadInput) {
  form.append('name', input.name)
  form.append('bead_type', input.beadType)
  form.append('color_hex', input.colorHex)
  form.append('size_mm', String(input.sizeMm))
  form.append('price', input.price)
  form.append('stock', String(input.stock))
  form.append('is_active', input.isActive ? 'true' : 'false')
  if (input.imageFile) form.append('image', input.imageFile)
}

function appendBracelet(form: FormData, input: AdminBraceletInput) {
  form.append('name', input.name)
  form.append('description', input.description)
  form.append('price', input.price)
  form.append('stock', String(input.stock))
  form.append('ordering', String(input.ordering))
  form.append('is_featured', input.isFeatured ? 'true' : 'false')
  form.append('is_active', input.isActive ? 'true' : 'false')
  form.append(
    'composition',
    JSON.stringify(
      input.composition.map((entry) => ({
        bead: entry.beadId,
        position: entry.position,
        quantity: entry.quantity,
      })),
    ),
  )
  if (input.coverImage) form.append('cover_image', input.coverImage)
  for (const image of input.images) form.append('images', image)
  for (const id of input.removeImageIds) {
    form.append('remove_image_ids', String(id))
  }
}

export function createAdminCatalogRepository(
  api: ApiClient,
): AdminCatalogRepository {
  return {
    async listBeads(query: AdminListQuery) {
      const response = await api.get<{ count: number; results: ApiBead[] }>(
        '/catalog/admin/beads/',
        {
          query: {
            search: query.search?.trim() || undefined,
            page: query.page,
            page_size: query.pageSize,
          },
        },
      )
      return {
        count: response.count,
        results: response.results.map(mapBead),
      } satisfies Paginated<AdminBead>
    },

    async createBead(input) {
      const form = new FormData()
      appendBead(form, input)
      return mapBead(await api.post<ApiBead>('/catalog/admin/beads/', form))
    },

    async updateBead(id, input) {
      const form = new FormData()
      appendBead(form, input)
      return mapBead(await api.patch<ApiBead>(`/catalog/admin/beads/${id}/`, form))
    },

    async deleteBead(id) {
      await api.delete(`/catalog/admin/beads/${id}/`)
    },

    async listBracelets(query: AdminListQuery) {
      const response = await api.get<{
        count: number
        results: ApiBraceletSummary[]
      }>('/catalog/admin/bracelets/', {
        query: {
          search: query.search?.trim() || undefined,
          page: query.page,
          page_size: query.pageSize,
        },
      })
      return {
        count: response.count,
        results: response.results.map(mapSummary),
      } satisfies Paginated<AdminBraceletSummary>
    },

    async getBracelet(id) {
      return mapDetail(
        await api.get<ApiBraceletDetail>(`/catalog/admin/bracelets/${id}/`),
      )
    },

    async createBracelet(input) {
      const form = new FormData()
      appendBracelet(form, input)
      return mapDetail(
        await api.post<ApiBraceletDetail>('/catalog/admin/bracelets/', form),
      )
    },

    async updateBracelet(id, input) {
      const form = new FormData()
      appendBracelet(form, input)
      return mapDetail(
        await api.patch<ApiBraceletDetail>(
          `/catalog/admin/bracelets/${id}/`,
          form,
        ),
      )
    },

    async deleteBracelet(id) {
      await api.delete(`/catalog/admin/bracelets/${id}/`)
    },
  }
}
