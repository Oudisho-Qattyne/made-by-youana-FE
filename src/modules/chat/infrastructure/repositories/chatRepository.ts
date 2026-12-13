import type { ApiClient } from '@core/infrastructure/api'

import type {
  ChatAddress,
  ChatConversation,
  ChatMessage,
  ChatOrder,
  ChatPerson,
  ChatProfile,
  ChatThread,
} from '../../domain/entities/chat'
import type { ChatRepository } from '../../domain/repositories/ChatRepository'

interface ApiSender {
  id: number
  name: string
  is_owner: boolean
}

interface ApiPerson {
  id: number
  name: string
  email: string
  display_name: string
  phone: string
  is_owner: boolean
}

interface ApiMessage {
  id: number
  body: string
  sender: ApiSender
  mine?: boolean
  created_at: string
}

interface ApiThread {
  id: number
  customer: ApiPerson
  unread: number
  last_message_at: string
  messages: ApiMessage[]
}

interface ApiConversation {
  id: number
  customer: ApiPerson
  unread: number
  last_message_at: string
  last_message: ApiMessage | null
}

interface ApiProfile {
  customer: ApiPerson
  addresses: {
    id: number
    label: string
    full_name: string
    phone: string
    street: string
    city: string
    postal_code: string
  }[]
  orders: {
    number: string
    status: string
    status_display: string
    total: string
    currency: string
    created_at: string
    item_names: string[]
  }[]
}

function mapPerson(api: ApiPerson): ChatPerson {
  return {
    id: api.id,
    name: api.name,
    email: api.email,
    displayName: api.display_name,
    phone: api.phone,
    isOwner: api.is_owner,
  }
}

export function mapMessage(api: ApiMessage, viewerId?: number): ChatMessage {
  return {
    id: api.id,
    body: api.body,
    sender: { id: api.sender.id, name: api.sender.name, isOwner: api.sender.is_owner },
    mine: api.mine ?? (viewerId !== undefined && api.sender.id === viewerId),
    createdAt: api.created_at,
  }
}

function mapThread(api: ApiThread): ChatThread {
  return {
    id: api.id,
    customer: mapPerson(api.customer),
    unread: api.unread,
    lastMessageAt: api.last_message_at,
    messages: (api.messages ?? []).map((message) => mapMessage(message)),
  }
}

function mapConversation(api: ApiConversation): ChatConversation {
  return {
    id: api.id,
    customer: mapPerson(api.customer),
    unread: api.unread,
    lastMessageAt: api.last_message_at,
    lastMessage: api.last_message ? mapMessage(api.last_message) : null,
  }
}

function mapProfile(api: ApiProfile): ChatProfile {
  return {
    customer: mapPerson(api.customer),
    addresses: (api.addresses ?? []).map<ChatAddress>((address) => ({
      id: address.id,
      label: address.label,
      fullName: address.full_name,
      phone: address.phone,
      street: address.street,
      city: address.city,
      postalCode: address.postal_code,
    })),
    orders: (api.orders ?? []).map<ChatOrder>((order) => ({
      number: order.number,
      status: order.status,
      statusDisplay: order.status_display,
      total: Number.parseFloat(order.total),
      currency: order.currency,
      createdAt: order.created_at,
      itemNames: order.item_names ?? [],
    })),
  }
}

/** The socket lives on the API host, not on the static site host. */
export function chatSocketUrl(api: ApiClient, conversationId: number, token: string): string {
  const base = api.baseURL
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

export function createChatRepository(api: ApiClient): ChatRepository {
  return {
    async myThread() {
      return mapThread(await api.get<ApiThread>('/chat/my/'))
    },

    async sendMine(body: string) {
      return mapThread(
        await api.post<ApiThread>('/chat/my/messages/', { body }),
      )
    },

    async readMine() {
      await api.post<void>('/chat/my/read/')
    },

    async conversations() {
      return (await api.get<ApiConversation[]>('/chat/conversations/')).map(
        mapConversation,
      )
    },

    async thread(id: number) {
      return mapThread(await api.get<ApiThread>(`/chat/conversations/${id}/`))
    },

    async sendAsOwner(id: number, body: string) {
      return mapThread(
        await api.post<ApiThread>(`/chat/conversations/${id}/messages/`, { body }),
      )
    },

    async readAsOwner(id: number) {
      await api.post<void>(`/chat/conversations/${id}/read/`)
    },

    async profile(id: number) {
      return mapProfile(
        await api.get<ApiProfile>(`/chat/conversations/${id}/profile/`),
      )
    },
  }
}
