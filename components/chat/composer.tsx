'use client'

import { SendHorizontal } from 'lucide-react'
import { type FormEvent, type KeyboardEvent, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MAX_MESSAGE_LENGTH, containsEmoji } from '@/lib/validation'
import { cn } from '@/lib/utils'

export function Composer({ onSend }: { onSend: (body: string) => Promise<void> }) {
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const hasEmoji = containsEmoji(value)
  const trimmed = value.trim()
  const tooLong = trimmed.length > MAX_MESSAGE_LENGTH
  const canSend = trimmed.length > 0 && !hasEmoji && !tooLong
  const nearLimit = trimmed.length > MAX_MESSAGE_LENGTH - 200

  async function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!canSend) return
    const body = trimmed
    setValue('')
    setError(null)
    textareaRef.current?.focus()
    try {
      await onSend(body)
    } catch (err) {
      setValue(body)
      setError(err instanceof Error ? err.message : 'Message could not be sent.')
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== 'Enter' || e.shiftKey) return
    if (e.nativeEvent.isComposing || e.keyCode === 229) return
    e.preventDefault()
    void submit()
  }

  const hint = error
    ? error
    : hasEmoji
      ? 'Chit Chat is text-only. Remove emojis and stickers to send.'
      : null

  return (
    <div className="shrink-0 border-t bg-card px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-6">
      <form onSubmit={submit} className="mx-auto flex max-w-3xl flex-col gap-1.5">
        <div className="flex items-end gap-2 rounded-xl border bg-background p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
          <label htmlFor="message" className="sr-only">
            Message
          </label>
          <Textarea
            id="message"
            ref={textareaRef}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError(null)
            }}
            onKeyDown={handleKeyDown}
            placeholder="Write a message in any language..."
            rows={1}
            dir="auto"
            enterKeyHint="send"
            aria-invalid={hasEmoji || tooLong || Boolean(error)}
            aria-describedby="composer-hint"
            className="max-h-40 min-h-9 flex-1 resize-none border-0 bg-transparent px-2 py-2 text-[15px] shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <Button type="submit" size="icon-lg" disabled={!canSend} aria-label="Send message">
            <SendHorizontal aria-hidden="true" />
          </Button>
        </div>
        <div id="composer-hint" className="flex min-h-4 items-center justify-between gap-3 px-1 text-xs">
          <span role={hint ? 'alert' : undefined} className={cn(hint ? 'text-destructive' : 'text-muted-foreground')}>
            {hint ?? (
              <span className="hidden sm:inline">Enter to send, Shift + Enter for a new line</span>
            )}
          </span>
          {nearLimit && (
            <span className={cn('tabular-nums', tooLong ? 'text-destructive' : 'text-muted-foreground')}>
              {trimmed.length}/{MAX_MESSAGE_LENGTH}
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
