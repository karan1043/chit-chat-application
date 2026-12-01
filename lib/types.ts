export type ChatMessage = {
  id: number
  userId: string
  authorName: string
  body: string
  createdAt: string
  pending?: boolean
}

export type ChatMember = {
  id: string
  displayName: string
  role: 'owner' | 'member'
  online: boolean
}

export type RoomInfo = {
  code: string
  name: string
  description: string
  maxMembers: number
}

export type RoomSnapshot = {
  room: RoomInfo
  members: ChatMember[]
  messages: ChatMessage[]
}

export type RoomSummary = {
  code: string
  name: string
  description: string
  maxMembers: number
  role: string
  memberCount: number
  lastMessageAt: string | null
}

export type FormState = { error?: string } | undefined
