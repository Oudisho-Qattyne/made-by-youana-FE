import type { ChatConversation, ChatProfile, ChatThread } from '../entities/chat'

export interface ChatRepository {
  myThread(): Promise<ChatThread>
  sendMine(body: string): Promise<ChatThread>
  readMine(): Promise<void>
  conversations(): Promise<ChatConversation[]>
  thread(id: number): Promise<ChatThread>
  sendAsOwner(id: number, body: string): Promise<ChatThread>
  readAsOwner(id: number): Promise<void>
  profile(id: number): Promise<ChatProfile>
}
