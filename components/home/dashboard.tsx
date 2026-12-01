import { ChevronRight, LogOut, MessageSquareDashed } from 'lucide-react'
import Link from 'next/link'
import { signOut } from '@/app/actions'
import { Avatar, Brand } from '@/components/brand'
import { CreateRoomForm, JoinRoomForm } from '@/components/home/room-forms'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { CurrentUser } from '@/lib/session'
import type { RoomSummary } from '@/lib/types'

function formatActivity(iso: string | null) {
  if (!iso) return 'No messages yet'
  return `Last message ${new Intl.DateTimeFormat('en', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))}`
}

export function Dashboard({ user, rooms }: { user: CurrentUser; rooms: RoomSummary[] }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <Brand />
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar name={user.displayName} className="size-8" />
              <span className="text-sm font-medium" dir="auto">
                {user.displayName}
              </span>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut data-icon="inline-start" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-5 py-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome, <span dir="auto">{user.displayName}</span>
          </h1>
          <p className="text-muted-foreground">Start a new room or jump into an existing one.</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <CreateRoomForm />
          <JoinRoomForm />
        </div>

        <section aria-labelledby="your-rooms" className="flex flex-col gap-3">
          <h2 id="your-rooms" className="text-sm font-medium text-muted-foreground">
            Your rooms ({rooms.length})
          </h2>
          {rooms.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-12 text-center">
              <MessageSquareDashed className="size-6 text-muted-foreground" aria-hidden="true" />
              <p className="font-medium">No rooms yet</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                Create a room above and share its code, or join one with a code from a colleague.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col divide-y overflow-hidden rounded-xl border bg-card">
              {rooms.map((room) => (
                <li key={room.code}>
                  <Link
                    href={`/room/${room.code}`}
                    className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <Avatar name={room.name} className="rounded-lg" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium" dir="auto">
                          {room.name}
                        </span>
                        {room.role === 'owner' && <Badge variant="secondary">Owner</Badge>}
                      </div>
                      <span className="truncate text-sm text-muted-foreground">
                        {room.memberCount}/{room.maxMembers} members · {formatActivity(room.lastMessageAt)}
                      </span>
                    </div>
                    <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
                      {room.code}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}
