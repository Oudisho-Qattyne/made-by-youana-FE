export interface AdminChatMessage {
  id: number
  body: string
  sender: { id: number; name: string; isOwner: boolean }
  createdAt: string
}

export interface AdminChatCustomer {
  id: number
  name: string
  email: string
  phone: string
}

export interface AdminChatConversation {
  id: number
  customer: AdminChatCustomer
  unread: number
  lastMessageAt: string
  lastMessage: AdminChatMessage | null
}

export interface AdminChatThread {
  id: number
  customer: AdminChatCustomer
  unread: number
  messages: AdminChatMessage[]
}

export interface AdminChatOrder {
  number: string
  status: string
  statusDisplay: string
  total: number
  currency: string
  createdAt: string
  itemNames: string[]
}

export interface AdminChatProfile {
  customer: AdminChatCustomer
  addresses: {
    id: number
    label: string
    fullName: string
    phone: string
    street: string
    city: string
    postalCode: string
  }[]
  orders: AdminChatOrder[]
}
