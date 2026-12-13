import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'

import { apiClient, authTokenStore } from '@core/infrastructure/api'

import type { ChatMessage } from '../../domain/entities/chat'
import {
  chatSocketUrl,
  createChatRepository,
  mapMessage,
} from '../../infrastructure/repositories/chatRepository'

export function useChatRepository() {
  return useMemo(() => createChatRepository(apiClient), [])
}

/**
 * One socket per open conversation. It reconnects every 3 seconds while the
 * page is open, and falls back to the REST send when it is not connected yet.
 */
export function useChatSocket(
  conversationId: number | undefined,
  onMessage: (message: ChatMessage) => void,
) {
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<WebSocket | null>(null)
  const handlerRef = useRef(onMessage)
  handlerRef.current = onMessage

  useEffect(() => {
    if (!conversationId) return
    let closed = false
    let retry: number | undefined

    const connect = () => {
      const token = authTokenStore.getAccessToken()
      if (!token) return
      const socket = new WebSocket(chatSocketUrl(apiClient, conversationId, token))
      socketRef.current = socket
      socket.onopen = () => {
        if (!closed) setConnected(true)
      }
      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string) as Parameters<typeof mapMessage>[0]
          handlerRef.current(mapMessage(data))
        } catch {
          /* a broken frame is ignored; the next one still works */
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
  }, [conversationId])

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

export function useMyChat() {
  const repository = useChatRepository()
  return useQuery({
    queryKey: ['chat', 'my'],
    queryFn: () => repository.myThread(),
  })
}

export function useAdminConversations() {
  const repository = useChatRepository()
  return useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: () => repository.conversations(),
    refetchInterval: 30_000,
  })
}

export function useAdminThread(id: number | undefined) {
  const repository = useChatRepository()
  return useQuery({
    queryKey: ['chat', 'thread', id],
    queryFn: () => repository.thread(id as number),
    enabled: Boolean(id),
  })
}

export function useChatProfile(id: number | undefined) {
  const repository = useChatRepository()
  return useQuery({
    queryKey: ['chat', 'profile', id],
    queryFn: () => repository.profile(id as number),
    enabled: Boolean(id),
  })
}
