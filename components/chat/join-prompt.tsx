'use client'

import { ArrowLeft, Users } from 'lucide-react'
import Link from 'next/link'
import { useActionState } from 'react'
import { joinRoom } from '@/app/actions'
import { Avatar, Brand } from '@/components/brand'
import { Button, buttonVariants } from '@/components/ui/button'

type Props = {
  code: string
  name: string
  description: string
  memberCount: number
  maxMembers: number
}

export function JoinPrompt({ code, name, description, memberCount, maxMembers }: Props) {
  const [state, action, pending] = useActionState(joinRoom, undefined)
  const isFull = memberCount >= maxMembers

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-5 py-10">
      <Brand />
      <main className="flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border bg-card p-8 text-center shadow-sm">
        <Avatar name={name} className="size-14 rounded-xl text-base" />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-balance text-xl font-semibold" dir="auto">
            {name}
          </h1>
          {description && (
            <p className="text-pretty text-sm text-muted-foreground" dir="auto">
              {description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Users className="size-4" aria-hidden="true" />
            {memberCount}/{maxMembers} members
          </span>
          <span className="font-mono">{code}</span>
        </div>
        <form action={action} className="flex w-full flex-col gap-3">
          <input type="hidden" name="code" value={code} />
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-10 w-full" disabled={pending || isFull}>
            {isFull ? 'Room is full' : pending ? 'Joining...' : 'Join room'}
          </Button>
          <Link href="/" className={buttonVariants({ variant: 'ghost', className: 'h-10 w-full' })}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to my rooms
          </Link>
        </form>
      </main>
    </div>
  )
}
