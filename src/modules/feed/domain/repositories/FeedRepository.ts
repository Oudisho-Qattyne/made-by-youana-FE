import type { FeedComment, FeedPost } from '../entities/post'

export interface FeedRepository {
  posts(): Promise<FeedPost[]>
  toggleLike(postId: number): Promise<{ liked: boolean; likeCount: number }>
  comments(postId: number): Promise<FeedComment[]>
  addComment(postId: number, body: string, parentId?: number | null): Promise<FeedComment>
  removeComment(commentId: number): Promise<void>
}
