export interface ChatPerson {
  id: number
  name: string
  email: string
  displayName: string
  phone: string
  isOwner: boolean
}

export interface ChatMessage {
  id: number
  body: string
  sender: { id: number; name: string; isOwner: boolean }
  mine: boolean
  createdAt: string
}

export interface ChatThread {
  id: number
  customer: ChatPerson
  unread: number
  lastMessageAt: string
  messages: ChatMessage[]
}

export interface ChatConversation {
  id: number
  customer: ChatPerson
  unread: number
  lastMessageAt: string
  lastMessage: ChatMessage | null
}

export interface ChatOrder {
  number: string
  status: string
  statusDisplay: string
  total: number
  currency: string
  createdAt: string
  itemNames: string[]
}

export interface ChatAddress {
  id: number
  label: string
  fullName: string
  phone: string
  street: string
  city: string
  postalCode: string
}

export interface ChatProfile {
  customer: ChatPerson
  addresses: ChatAddress[]
  orders: ChatOrder[]
}
