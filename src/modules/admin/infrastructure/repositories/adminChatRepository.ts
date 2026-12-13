import type { ApiClient } from '@core/infrastructure/api'

import type {
  AdminChatConversation,
  AdminChatMessage,
  AdminChatProfile,
  AdminChatThread,
} from '../../domain/entities/adminChat'

interface ApiPerson {
  id: number
  name: string
  email: string
  phone: string
}

interface ApiMessage {
  id: number
  body: string
  sender: { id: number; name: string; is_owner: boolean }
  created_at: string
}

interface ApiConversation {
  id: number
  customer: ApiPerson
  unread: number
  last_message_at: string
  last_message: ApiMessage | null
}

interface ApiThread {
  id: number
  customer: ApiPerson
  unread: number
  messages: ApiMessage[]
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

function mapCustomer(api: ApiPerson) {
  return { id: api.id, name: api.name, email: api.email, phone: api.phone }
}

export function mapAdminMessage(api: ApiMessage): AdminChatMessage {
  return {
    id: api.id,
    body: api.body,
    sender: { id: api.sender.id, name: api.sender.name, isOwner: api.sender.is_owner },
    createdAt: api.created_at,
  }
}

function mapConversation(api: ApiConversation): AdminChatConversation {
  return {
    id: api.id,
    customer: mapCustomer(api.customer),
    unread: api.unread,
    lastMessageAt: api.last_message_at,
    lastMessage: api.last_message ? mapAdminMessage(api.last_message) : null,
  }
}

function mapThread(api: ApiThread): AdminChatThread {
  return {
    id: api.id,
    customer: mapCustomer(api.customer),
    unread: api.unread,
    messages: (api.messages ?? []).map(mapAdminMessage),
  }
}

export interface AdminChatRepository {
  conversations(): Promise<AdminChatConversation[]>
  thread(id: number): Promise<AdminChatThread>
  send(id: number, body: string): Promise<AdminChatThread>
  read(id: number): Promise<void>
  profile(id: number): Promise<AdminChatProfile>
}

export function createAdminChatRepository(api: ApiClient): AdminChatRepository {
  return {
    async conversations() {
      return (await api.get<ApiConversation[]>('/chat/conversations/')).map(
        mapConversation,
      )
    },

    async thread(id: number) {
      return mapThread(await api.get<ApiThread>(`/chat/conversations/${id}/`))
    },

    async send(id: number, body: string) {
      return mapThread(
        await api.post<ApiThread>(`/chat/conversations/${id}/messages/`, { body }),
      )
    },

    async read(id: number) {
      await api.post<void>(`/chat/conversations/${id}/read/`)
    },

    async profile(id: number) {
      const apiProfile = await api.get<ApiProfile>(
        `/chat/conversations/${id}/profile/`,
      )
      return {
        customer: mapCustomer(apiProfile.customer),
        addresses: (apiProfile.addresses ?? []).map((address) => ({
          id: address.id,
          label: address.label,
          fullName: address.full_name,
          phone: address.phone,
          street: address.street,
          city: address.city,
          postalCode: address.postal_code,
        })),
        orders: (apiProfile.orders ?? []).map((order) => ({
          number: order.number,
          status: order.status,
          statusDisplay: order.status_display,
          total: Number.parseFloat(order.total),
          currency: order.currency,
          createdAt: order.created_at,
          itemNames: order.item_names ?? [],
        })),
      }
    },
  }
}
