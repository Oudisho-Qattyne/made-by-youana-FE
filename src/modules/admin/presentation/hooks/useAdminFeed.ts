import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient } from '@core/infrastructure/api'

import type { AdminFeedInput } from '../../domain/entities/adminFeed'
import { createAdminFeedRepository } from '../../infrastructure/repositories/adminFeedRepository'

export function useAdminFeedRepository() {
  return useMemo(() => createAdminFeedRepository(apiClient), [])
}

function useInvalidateFeed() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: ['admin', 'feed'] })
    void queryClient.invalidateQueries({ queryKey: ['feed'] })
  }
}

export function useAdminFeedPosts() {
  const repository = useAdminFeedRepository()
  return useQuery({
    queryKey: ['admin', 'feed', 'posts'],
    queryFn: () => repository.list(),
  })
}

export function useCreateFeedPost() {
  const repository = useAdminFeedRepository()
  const invalidate = useInvalidateFeed()
  return useMutation({
    mutationFn: (input: AdminFeedInput) => repository.create(input),
    onSuccess: invalidate,
  })
}

export function useUpdateFeedPost() {
  const repository = useAdminFeedRepository()
  const invalidate = useInvalidateFeed()
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: AdminFeedInput }) =>
      repository.update(id, input),
    onSuccess: invalidate,
  })
}

export function useDeleteFeedPost() {
  const repository = useAdminFeedRepository()
  const invalidate = useInvalidateFeed()
  return useMutation({
    mutationFn: (id: number) => repository.remove(id),
    onSuccess: invalidate,
  })
}
