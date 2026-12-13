import type { ApiClient } from '@core/infrastructure/api'

import type {
  FeedAuthor,
  FeedComment,
  FeedMedia,
  FeedPost,
} from '../../domain/entities/post'
import type { FeedRepository } from '../../domain/repositories/FeedRepository'

interface ApiAuthor {
  id: number
  name: string
  display_name: string
  is_owner: boolean
}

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
  author: ApiAuthor
  like_count: number
  comment_count: number
  liked_by_me: boolean
  created_at: string
  updated_at: string
}

interface ApiComment {
  id: number
  post: number
  parent: number | null
  author: ApiAuthor | null
  body: string
  is_deleted: boolean
  can_delete: boolean
  replies: ApiComment[]
  created_at: string
}

function mapAuthor(api: ApiAuthor): FeedAuthor {
  return {
    id: api.id,
    name: api.name,
    displayName: api.display_name,
    isOwner: api.is_owner,
  }
}

function mapPost(api: ApiPost): FeedPost {
  return {
    id: api.id,
    title: api.title,
    body: api.body,
    media: (api.media ?? []).map<FeedMedia>((item) => ({
      id: item.id,
      url: item.url,
      kind: item.kind === 'video' ? 'video' : 'image',
    })),
    isPublished: api.is_published,
    author: mapAuthor(api.author),
    likeCount: api.like_count,
    commentCount: api.comment_count,
    likedByMe: api.liked_by_me,
    createdAt: api.created_at,
    updatedAt: api.updated_at,
  }
}

export function mapComment(api: ApiComment): FeedComment {
  return {
    id: api.id,
    postId: api.post,
    parentId: api.parent,
    author: api.author ? mapAuthor(api.author) : null,
    body: api.body,
    isDeleted: api.is_deleted,
    canDelete: api.can_delete,
    replies: (api.replies ?? []).map(mapComment),
    createdAt: api.created_at,
  }
}

export function createFeedRepository(api: ApiClient): FeedRepository {
  return {
    async posts() {
      const response = await api.get<{ results?: ApiPost[] } | ApiPost[]>(
        '/feed/posts/',
        { query: { page_size: 50 } },
      )
      const list = Array.isArray(response) ? response : (response.results ?? [])
      return list.map(mapPost)
    },

    async toggleLike(postId: number) {
      const response = await api.post<{ liked: boolean; like_count: number }>(
        `/feed/posts/${postId}/like/`,
      )
      return { liked: response.liked, likeCount: response.like_count }
    },

    async comments(postId: number) {
      const response = await api.get<ApiComment[]>(`/feed/posts/${postId}/comments/`, {
        auth: false,
      })
      return response.map(mapComment)
    },

    async addComment(postId: number, body: string, parentId?: number | null) {
      const response = await api.post<ApiComment>(`/feed/posts/${postId}/comments/`, {
        body,
        parent: parentId ?? null,
      })
      return mapComment(response)
    },

    async removeComment(commentId: number) {
      await api.delete<void>(`/feed/comments/${commentId}/`)
    },
  }
}
