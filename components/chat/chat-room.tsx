'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import useSWR from 'swr'
import { Composer } from '@/components/chat/composer'
import { MemberPanel } from '@/components/chat/member-panel'
import { MessageList } from '@/components/chat/message-list'
import { RoomHeader } from '@/components/chat/room-header'
import type { CurrentUser } from '@/lib/session'
import type { ChatMessage, RoomSnapshot } from '@/lib/types'

class FetchError extends Error {
  constructor(public status: number) {
    super(`Request failed with ${status}`)
  }
}

async function fetchSnapshot(url: string): Promise<RoomSnapshot> {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) throw new FetchError(res.status)
  return res.json()
}

type Props = {
  code: string
  currentUser: CurrentUser
  initialSnapshot: RoomSnapshot
}

export function ChatRoom({ code, currentUser, initialSnapshot }: Props) {
  const router = useRouter()
  const [membersOpen, setMembersOpen] = useState(false)
  const key = `/api/rooms/${code}`

  const { data, error, mutate } = useSWR<RoomSnapshot>(key, fetchSnapshot, {
    fallbackData: initialSnapshot,
    refreshInterval: 2000,
    dedupingInterval: 1000,
    revalidateOnMount: false,
    onError(err) {
      if (err instanceof FetchError && (err.status === 401 || err.status === 403)) {
        router.replace('/')
      }
    },
  })

  const snapshot = data ?? initialSnapshot
  const onlineCount = snapshot.members.filter((m) => m.online).length

  async function sendMessage(body: string) {
    const optimistic: ChatMessage = {
      id: -Date.now(),
      userId: currentUser.id,
      authorName: currentUser.displayName,
      body,
      createdAt: new Date().toISOString(),
      pending: true,
    }
    const append = (current: RoomSnapshot | undefined, message: ChatMessage): RoomSnapshot => {
      const base = current ?? snapshot
      return { ...base, messages: [...base.messages.filter((m) => m.id !== optimistic.id), message] }
    }

    await mutate(
      async (current) => {
        const res = await fetch(key, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ body }),
        })
        const payload = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(payload.error ?? 'Message could not be sent.')
        return append(current, payload.message as ChatMessage)
      },
      {
        optimisticData: (current) => append(current, optimistic),
        rollbackOnError: true,
        populateCache: true,
        revalidate: false,
      },
    )
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <RoomHeader
        room={snapshot.room}
        memberCount={snapshot.members.length}
        onlineCount={onlineCount}
        membersOpen={membersOpen}
        onToggleMembers={() => setMembersOpen((open) => !open)}
        connectionLost={Boolean(error) && !(error instanceof FetchError && error.status < 500)}
      />
      <div className="relative flex min-h-0 flex-1">
        <main className="flex min-w-0 flex-1 flex-col">
          <MessageList messages={snapshot.messages} currentUserId={currentUser.id} roomName={snapshot.room.name} />
          <Composer onSend={sendMessage} />
        </main>
        <MemberPanel
          members={snapshot.members}
          maxMembers={snapshot.room.maxMembers}
          currentUserId={currentUser.id}
          open={membersOpen}
          onClose={() => setMembersOpen(false)}
        />
      </div>
    </div>
  )
}
