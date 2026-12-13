export interface FeedAuthor {
  id: number
  name: string
  displayName: string
  isOwner: boolean
}

export interface FeedComment {
  id: number
  postId: number
  parentId: number | null
  author: FeedAuthor | null
  body: string
  isDeleted: boolean
  canDelete: boolean
  replies: FeedComment[]
  createdAt: string
}

export interface FeedMedia {
  id: number
  url: string
  kind: 'image' | 'video'
}

export interface FeedPost {
  id: number
  title: string
  body: string
  media: FeedMedia[]
  isPublished: boolean
  author: FeedAuthor
  likeCount: number
  commentCount: number
  likedByMe: boolean
  createdAt: string
  updatedAt: string
}
