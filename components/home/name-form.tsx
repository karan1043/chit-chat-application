'use client'

import { ArrowRight } from 'lucide-react'
import { useActionState, useSyncExternalStore } from 'react'
import { startSession } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MAX_NAME_LENGTH } from '@/lib/validation'

const subscribeNoop = () => () => {}

export function NameForm({ next, inviteCode }: { next?: string; inviteCode?: string }) {
  const [state, action, pending] = useActionState(startSession, undefined)
  const hydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )

  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">
          {inviteCode ? `You've been invited to room ${inviteCode}` : 'Get started'}
        </h2>
        <p className="text-sm text-muted-foreground">
          Choose the name your colleagues will see. No password or download needed.
        </p>
      </div>
      <input type="hidden" name="next" value={next ?? ''} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="displayName">Display name</Label>
        {/* Password-manager extensions mutate this field before hydration, so it is rendered client-only. */}
        {hydrated ? (
          <Input
            id="displayName"
            name="displayName"
            placeholder="e.g. Priya Sharma"
            autoComplete="name"
            maxLength={MAX_NAME_LENGTH}
            required
            dir="auto"
            aria-invalid={Boolean(state?.error)}
            aria-describedby={state?.error ? 'name-error' : undefined}
            className="h-10"
            suppressHydrationWarning
          />
        ) : (
          <div aria-hidden="true" className="h-10 w-full rounded-lg border border-input" />
        )}
        {state?.error && (
          <p id="name-error" role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
      </div>
      <Button type="submit" size="lg" className="h-10" disabled={pending}>
        {pending ? 'Setting up...' : inviteCode ? 'Join the room' : 'Continue'}
        <ArrowRight data-icon="inline-end" aria-hidden="true" />
      </Button>
    </form>
  )
}
