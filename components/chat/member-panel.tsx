'use client'

import { X } from 'lucide-react'
import { Avatar } from '@/components/brand'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { ChatMember } from '@/lib/types'
import { cn } from '@/lib/utils'

type Props = {
  members: ChatMember[]
  maxMembers: number
  currentUserId: string
  open: boolean
  onClose: () => void
}

export function MemberPanel({ members, maxMembers, currentUserId, open, onClose }: Props) {
  const sorted = [...members].sort((a, b) => Number(b.online) - Number(a.online))

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close members"
          onClick={onClose}
          className="absolute inset-0 z-10 bg-background/60 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        aria-label="Room members"
        className={cn(
          'absolute inset-y-0 right-0 z-20 w-72 flex-col border-l bg-card lg:static lg:flex',
          open ? 'flex' : 'hidden',
        )}
      >
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h2 className="text-sm font-semibold">
            Members{' '}
            <span className="font-normal text-muted-foreground">
              {members.length}/{maxMembers}
            </span>
          </h2>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close members" className="lg:hidden">
            <X aria-hidden="true" />
          </Button>
        </div>
        <ul className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
          {sorted.map((member) => (
            <li key={member.id} className="flex items-center gap-3 rounded-lg px-2 py-2">
              <div className="relative">
                <Avatar name={member.displayName} className="size-8" />
                <span
                  className={cn(
                    'absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card',
                    member.online ? 'bg-online' : 'bg-muted-foreground/40',
                  )}
                  aria-hidden="true"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium" dir="auto">
                  {member.displayName}
                  {member.id === currentUserId && (
                    <span className="font-normal text-muted-foreground"> (you)</span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground">{member.online ? 'Online' : 'Away'}</span>
              </div>
              {member.role === 'owner' && <Badge variant="secondary">Owner</Badge>}
            </li>
          ))}
        </ul>
      </aside>
    </>
  )
}
