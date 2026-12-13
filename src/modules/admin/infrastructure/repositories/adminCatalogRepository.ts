import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminCategory,
  AdminCategoryInput,
  AdminBead,
  AdminBeadInput,
  AdminBracelet,
  AdminBraceletInput,
  AdminBraceletSummary,
  AdminCompositionEntry,
  AdminListQuery,
  Paginated,
} from '../../domain/entities/adminCatalog'
import type { AdminCatalogRepository } from '../../domain/repositories/AdminCatalogRepository'

interface ApiCategory {
  id: number
  slug: string
  image: string | null
  position: number
  names: Record<'en' | 'ar' | 'nl', string>
  name: string
  is_active: boolean
  beads_count: number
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

function mapCategory(api: ApiCategory): AdminCategory {
  return {
    id: api.id,
    slug: api.slug,
    image: api.image,
    position: api.position,
    names: api.names,
    name: api.name,
    isActive: api.is_active ?? true,
    beadsCount: api.beads_count ?? 0,
  }
}

function mapBead(api: ApiBead): AdminBead {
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
  // A JSON string survives multipart and also clears the list when empty.
  form.append('category_ids', JSON.stringify(input.categoryIds))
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

    async previewBeadImage(file) {
      const form = new FormData()
      form.append('image', file)
      const response = await api.post<{
        image: string
        content_type: string
      }>('/catalog/admin/beads/image-preview/', form)
      const binary = atob(response.image)
      const bytes = new Uint8Array(binary.length)
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index)
      }
      return new Blob([bytes], {
        type: response.content_type || 'image/png',
      })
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

    async listCategories(query = {}) {
      const response = await api.get<{
        count: number
        results: ApiCategory[]
      }>('/catalog/admin/categories/', {
        query: {
          search: query.search?.trim() || undefined,
          page: query.page,
          page_size: query.pageSize ?? 100,
        },
      })
      return {
        count: response.count,
        results: response.results.map(mapCategory),
      } satisfies Paginated<AdminCategory>
    },

    async createCategory(input: AdminCategoryInput) {
      const form = categoryForm(input)
      return mapCategory(
        await api.post<ApiCategory>('/catalog/admin/categories/', form),
      )
    },

    async updateCategory(id, input) {
      const form = categoryForm(input)
      return mapCategory(
        await api.patch<ApiCategory>(`/catalog/admin/categories/${id}/`, form),
      )
    },

    async deleteCategory(id) {
      await api.delete(`/catalog/admin/categories/${id}/`)
    },
  }
}

function categoryForm(input: AdminCategoryInput): FormData {
  const form = new FormData()
  form.append('name_en', input.nameEn)
  form.append('name_ar', input.nameAr)
  form.append('name_nl', input.nameNl)
  form.append('position', String(input.position))
  form.append('is_active', input.isActive ? 'true' : 'false')
  if (input.imageFile) form.append('image', input.imageFile)
  return form
}
