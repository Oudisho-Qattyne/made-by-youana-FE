export interface AdminFeedMedia {
  id: number
  url: string
  kind: 'image' | 'video'
}

export interface AdminFeedPost {
  id: number
  title: string
  body: string
  media: AdminFeedMedia[]
  isPublished: boolean
  likeCount: number
  commentCount: number
  createdAt: string
  updatedAt: string
}

export interface AdminFeedInput {
  title: string
  body: string
  isPublished: boolean
  /** New photos and videos to add to the post. */
  mediaFiles: File[]
  /** Photos and videos to take off the post. */
  removeMediaIds: number[]
}
