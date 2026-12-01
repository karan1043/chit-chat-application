import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ChatRoom } from '@/components/chat/chat-room'
import { JoinPrompt } from '@/components/chat/join-prompt'
import { countMembers, getRoomByCode, getRoomSnapshot, isMember } from '@/lib/rooms'
import { getCurrentUser } from '@/lib/session'
import { normalizeRoomCode } from '@/lib/validation'

type Props = { params: Promise<{ code: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = normalizeRoomCode((await params).code)
  return { title: code ? `Room ${code} · Chit Chat` : 'Chit Chat' }
}

export default async function RoomPage({ params }: Props) {
  const code = normalizeRoomCode((await params).code)
  if (!code) notFound()

  const user = await getCurrentUser()
  if (!user) redirect(`/?next=/room/${code}`)

  const room = await getRoomByCode(code)
  if (!room) notFound()

  if (!(await isMember(room.id, user.id))) {
    const memberCount = await countMembers(room.id)
    return (
      <JoinPrompt
        code={room.code}
        name={room.name}
        description={room.description}
        memberCount={memberCount}
        maxMembers={room.maxMembers}
      />
    )
  }

  const snapshot = await getRoomSnapshot(room, user.id)
  return <ChatRoom code={room.code} currentUser={user} initialSnapshot={snapshot} />
}
