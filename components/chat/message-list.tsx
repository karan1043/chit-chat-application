'use client'

import { MessageSquareText } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Avatar } from '@/components/brand'
import type { ChatMessage } from '@/lib/types'
import { cn } from '@/lib/utils'

const GROUP_WINDOW_MS = 5 * 60 * 1000

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' })

function dayLabel(date: Date) {
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return dayFormat.format(date)
}

type Props = { messages: ChatMessage[]; currentUserId: string; roomName: string }

export function MessageList({ messages, currentUserId, roomName }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)
  const lastMessage = messages.at(-1)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    if (stickToBottom.current || lastMessage?.userId === currentUserId) {
      el.scrollTop = el.scrollHeight
    }
  }, [lastMessage?.id, lastMessage?.userId, currentUserId])

  function handleScroll() {
    const el = scrollRef.current
    if (!el) return
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent">
          <MessageSquareText className="size-5 text-accent-foreground" aria-hidden="true" />
        </span>
        <p className="font-medium">
          This is the start of <span dir="auto">{roomName}</span>
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Send the first message. Share the invite link so colleagues can join from any device.
        </p>
      </div>
    )
  }

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      role="log"
      aria-live="polite"
      aria-label="Messages"
      className="flex-1 overflow-y-auto overscroll-contain"
    >
      <ol className="mx-auto flex max-w-3xl flex-col px-3 py-4 sm:px-6">
        {messages.map((message, index) => {
          const prev = messages[index - 1]
          const date = new Date(message.createdAt)
          const newDay = !prev || new Date(prev.createdAt).toDateString() !== date.toDateString()
          const grouped =
            !newDay &&
            prev?.userId === message.userId &&
            date.getTime() - new Date(prev.createdAt).getTime() < GROUP_WINDOW_MS
          const isOwn = message.userId === currentUserId

          return (
            <li key={message.id} className="flex flex-col">
              {newDay && (
                <div className="my-4 flex items-center gap-3" role="separator" aria-label={dayLabel(date)}>
                  <span className="h-px flex-1 bg-border" />
                  <span className="text-xs font-medium text-muted-foreground">{dayLabel(date)}</span>
                  <span className="h-px flex-1 bg-border" />
                </div>
              )}
              <article
                className={cn(
                  'group flex gap-3 rounded-lg px-2 hover:bg-muted/50',
                  grouped ? 'py-0.5' : 'mt-2 py-1.5',
                  message.pending && 'opacity-60',
                )}
              >
                {grouped ? (
                  <time
                    dateTime={message.createdAt}
                    className="w-9 shrink-0 pt-0.5 text-right text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100"
                  >
                    {timeFormat.format(date)}
                  </time>
                ) : (
                  <Avatar
                    name={message.authorName}
                    className={cn(isOwn && 'bg-primary text-primary-foreground')}
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  {!grouped && (
                    <header className="flex items-baseline gap-2">
                      <span className={cn('text-sm font-semibold', isOwn && 'text-primary')} dir="auto">
                        {message.authorName}
                        {isOwn && <span className="sr-only"> (you)</span>}
                      </span>
                      <time dateTime={message.createdAt} className="text-xs text-muted-foreground">
                        {message.pending ? 'Sending...' : timeFormat.format(date)}
                      </time>
                    </header>
                  )}
                  <p
                    dir="auto"
                    className="whitespace-pre-wrap break-words text-[15px] leading-relaxed text-foreground"
                  >
                    {message.body}
                  </p>
                </div>
              </article>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
