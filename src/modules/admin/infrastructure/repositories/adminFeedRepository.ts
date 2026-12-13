import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminFeedInput,
  AdminFeedMedia,
  AdminFeedPost,
} from '../../domain/entities/adminFeed'

interface ApiMedia {
  id: number
  url: string
  kind: string
}

interface ApiPost {
  id: number
  title: string
  body: string
  media: ApiMedia[]
  is_published: boolean
  like_count: number
  comment_count: number
  created_at: string
  updated_at: string
}

function mapMedia(api: ApiMedia): AdminFeedMedia {
  return {
    id: api.id,
    url: api.url,
    kind: api.kind === 'video' ? 'video' : 'image',
  }
}

function mapPost(api: ApiPost): AdminFeedPost {
  return {
    id: api.id,
    title: api.title,
    body: api.body,
    media: (api.media ?? []).map(mapMedia),
    isPublished: api.is_published,
    likeCount: api.like_count ?? 0,
    commentCount: api.comment_count ?? 0,
    createdAt: api.created_at,
    updatedAt: api.updated_at,
  }
}

/** Files and text go together in one multipart form. */
function toForm(input: AdminFeedInput): FormData {
  const form = new FormData()
  form.append('title', input.title)
  form.append('body', input.body)
  form.append('is_published', input.isPublished ? 'true' : 'false')
  for (const id of input.removeMediaIds) form.append('remove_media', String(id))
  for (const file of input.mediaFiles) form.append('media', file)
  return form
}

export interface AdminFeedRepository {
  list(): Promise<AdminFeedPost[]>
  create(input: AdminFeedInput): Promise<AdminFeedPost>
  update(id: number, input: AdminFeedInput): Promise<AdminFeedPost>
  remove(id: number): Promise<void>
}

export function createAdminFeedRepository(api: ApiClient): AdminFeedRepository {
  const path = (id?: number) =>
    id === undefined ? '/feed/admin/feed/posts/' : `/feed/admin/feed/posts/${id}/`

  return {
    async list() {
      const response = await api.get<{ count: number; results: ApiPost[] }>(path(), {
        query: { page_size: 50 },
      })
      return response.results.map(mapPost)
    },

    async create(input: AdminFeedInput) {
      return mapPost(await api.post<ApiPost>(path(), toForm(input)))
    },

    async update(id: number, input: AdminFeedInput) {
      return mapPost(await api.patch<ApiPost>(path(id), toForm(input)))
    },

    async remove(id: number) {
      await api.delete<void>(path(id))
    },
  }
}
