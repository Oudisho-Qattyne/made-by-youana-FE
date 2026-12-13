import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { apiClient, authTokenStore } from '@core/infrastructure/api'

import type { AdminChatMessage } from '../../domain/entities/adminChat'
import {
  createAdminChatRepository,
  mapAdminMessage,
} from '../../infrastructure/repositories/adminChatRepository'

export function useAdminChatRepository() {
  return useMemo(() => createAdminChatRepository(apiClient), [])
}

export function useAdminChatConversations() {
  const repository = useAdminChatRepository()
  return useQuery({
    queryKey: ['admin', 'chat', 'conversations'],
    queryFn: () => repository.conversations(),
    refetchInterval: 30_000,
  })
}

export function useAdminChatThread(id: number | undefined) {
  const repository = useAdminChatRepository()
  return useQuery({
    queryKey: ['admin', 'chat', 'thread', id],
    queryFn: () => repository.thread(id as number),
    enabled: Boolean(id),
  })
}

export function useAdminChatProfile(id: number | undefined) {
  const repository = useAdminChatRepository()
  return useQuery({
    queryKey: ['admin', 'chat', 'profile', id],
    queryFn: () => repository.profile(id as number),
    enabled: Boolean(id),
  })
}

function socketUrl(conversationId: number, token: string): string {
  const base = apiClient.baseURL
  let origin: string
  if (/^https?:\/\//i.test(base)) {
    const url = new URL(base)
    origin = `${url.protocol === 'https:' ? 'wss:' : 'ws:'}//${url.host}`
  } else {
    const scheme = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    origin = `${scheme}//${window.location.host}`
  }
  return `${origin}/ws/chat/${conversationId}/?token=${encodeURIComponent(token)}`
}

/** The owner's socket. Same rules as the customer one, own module copy. */
export function useAdminChatSocket(
  conversationId: number | undefined,
  onMessage: (message: AdminChatMessage) => void,
) {
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<WebSocket | null>(null)
  const handlerRef = useRef(onMessage)
  const queryClient = useQueryClient()
  handlerRef.current = onMessage

  useEffect(() => {
    if (!conversationId) return
    let closed = false
    let retry: number | undefined

    const connect = () => {
      const token = authTokenStore.getAccessToken()
      if (!token) return
      const socket = new WebSocket(socketUrl(conversationId, token))
      socketRef.current = socket
      socket.onopen = () => {
        if (!closed) setConnected(true)
      }
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string) as Parameters<
            typeof mapAdminMessage
          >[0]
          handlerRef.current(mapAdminMessage(data))
          void queryClient.invalidateQueries({ queryKey: ['admin', 'chat', 'conversations'] })
        } catch {
          /* ignore a broken frame */
        }
      }
      socket.onclose = () => {
        setConnected(false)
        if (!closed) retry = window.setTimeout(connect, 3000)
      }
      socket.onerror = () => socket.close()
    }

    connect()
    return () => {
      closed = true
      window.clearTimeout(retry)
      socketRef.current?.close()
      socketRef.current = null
    }
  }, [conversationId, queryClient])

  const send = useCallback((body: string): boolean => {
    const socket = socketRef.current
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify({ body }))
      return true
    }
    return false
  }, [])

  return { connected, send }
}
