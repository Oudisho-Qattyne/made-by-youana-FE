import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import { createFeedRepository } from '../../infrastructure/repositories/feedRepository'

export function useFeedRepository() {
  return useMemo(() => createFeedRepository(apiClient), [])
}

export function useFeedPosts() {
  const repository = useFeedRepository()
  return useQuery({
    queryKey: ['feed', 'posts'],
    queryFn: () => repository.posts(),
  })
}

export function useToggleLike() {
  const repository = useFeedRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (postId: number) => repository.toggleLike(postId),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed', 'posts'] })
    },
  })
}

export function usePostComments(postId: number) {
  const repository = useFeedRepository()
  return useQuery({
    queryKey: ['feed', 'comments', postId],
    queryFn: () => repository.comments(postId),
  })
}

export function useAddComment(postId: number) {
  const repository = useFeedRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { body: string; parentId?: number | null }) =>
      repository.addComment(postId, input.body, input.parentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed', 'comments', postId] })
      void queryClient.invalidateQueries({ queryKey: ['feed', 'posts'] })
    },
  })
}

export function useRemoveComment(postId: number) {
  const repository = useFeedRepository()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (commentId: number) => repository.removeComment(commentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['feed', 'comments', postId] })
      void queryClient.invalidateQueries({ queryKey: ['feed', 'posts'] })
    },
  })
}
