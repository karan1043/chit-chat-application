'use client'

import { ArrowLeft, Check, Link2, LogOut, Users, WifiOff } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { leaveRoom } from '@/app/actions'
import { Avatar } from '@/components/brand'
import { Button, buttonVariants } from '@/components/ui/button'
import type { RoomInfo } from '@/lib/types'

type Props = {
  room: RoomInfo
  memberCount: number
  onlineCount: number
  membersOpen: boolean
  onToggleMembers: () => void
  connectionLost: boolean
}

export function RoomHeader({
  room,
  memberCount,
  onlineCount,
  membersOpen,
  onToggleMembers,
  connectionLost,
}: Props) {
  const [copied, setCopied] = useState(false)

  async function copyInvite() {
    const url = `${window.location.origin}/room/${room.code}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      window.prompt('Copy this invite link', url)
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <header className="flex shrink-0 items-center gap-3 border-b bg-card px-3 py-2.5 sm:px-4">
      <Link
        href="/"
        aria-label="Back to my rooms"
        className={buttonVariants({ variant: 'ghost', size: 'icon' })}
      >
        <ArrowLeft aria-hidden="true" />
      </Link>
      <Avatar name={room.name} className="hidden rounded-lg sm:flex" />
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate font-semibold leading-tight" dir="auto">
          {room.name}
        </h1>
        <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
          {connectionLost ? (
            <>
              <WifiOff className="size-3 text-destructive" aria-hidden="true" />
              <span>Reconnecting...</span>
            </>
          ) : (
            <>
              <span className="size-1.5 rounded-full bg-online" aria-hidden="true" />
              <span>
                {onlineCount} online · {memberCount}/{room.maxMembers} members
              </span>
              <span className="hidden font-mono sm:inline">· {room.code}</span>
            </>
          )}
        </p>
      </div>

      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={copyInvite} aria-live="polite">
          {copied ? (
            <Check data-icon="inline-start" aria-hidden="true" />
          ) : (
            <Link2 data-icon="inline-start" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{copied ? 'Copied' : 'Invite'}</span>
          <span className="sr-only sm:hidden">{copied ? 'Invite link copied' : 'Copy invite link'}</span>
        </Button>
        <Button
          variant={membersOpen ? 'secondary' : 'ghost'}
          size="icon"
          onClick={onToggleMembers}
          aria-label="Show members"
          aria-pressed={membersOpen}
          className="lg:hidden"
        >
          <Users aria-hidden="true" />
        </Button>
        <form
          action={leaveRoom}
          onSubmit={(e) => {
            if (!window.confirm(`Leave "${room.name}"? You can rejoin with the code.`)) e.preventDefault()
          }}
        >
          <input type="hidden" name="code" value={room.code} />
          <Button type="submit" variant="ghost" size="icon" aria-label="Leave room">
            <LogOut aria-hidden="true" />
          </Button>
        </form>
      </div>
    </header>
  )
}
