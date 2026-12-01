'use client'

import { LogIn, Plus } from 'lucide-react'
import { useActionState } from 'react'
import { createRoom, joinRoom } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MAX_ROOM_DESCRIPTION_LENGTH, MAX_ROOM_NAME_LENGTH } from '@/lib/validation'

export function CreateRoomForm() {
  const [state, action, pending] = useActionState(createRoom, undefined)
  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">Create a room</h2>
        <p className="text-sm text-muted-foreground">You will get a code to share with up to 19 others.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="room-name">Room name</Label>
        <Input
          id="room-name"
          name="name"
          placeholder="e.g. Product Team Standup"
          maxLength={MAX_ROOM_NAME_LENGTH}
          required
          dir="auto"
          className="h-10"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="room-description">
          Purpose <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="room-description"
          name="description"
          placeholder="Daily updates and blockers"
          maxLength={MAX_ROOM_DESCRIPTION_LENGTH}
          dir="auto"
          className="h-10"
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-10" disabled={pending}>
        <Plus data-icon="inline-start" aria-hidden="true" />
        {pending ? 'Creating...' : 'Create room'}
      </Button>
    </form>
  )
}

export function JoinRoomForm() {
  const [state, action, pending] = useActionState(joinRoom, undefined)
  return (
    <form action={action} className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <div className="flex flex-col gap-1">
        <h2 className="font-semibold">Join with a code</h2>
        <p className="text-sm text-muted-foreground">Ask the room owner for the 6-character code.</p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="room-code">Room code</Label>
        <Input
          id="room-code"
          name="code"
          placeholder="ABC234"
          maxLength={6}
          required
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          className="h-10 font-mono uppercase tracking-[0.3em]"
        />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" variant="outline" size="lg" className="h-10" disabled={pending}>
        <LogIn data-icon="inline-start" aria-hidden="true" />
        {pending ? 'Joining...' : 'Join room'}
      </Button>
    </form>
  )
}
