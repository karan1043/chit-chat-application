import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { messages } from '@/lib/db/schema'
import { getRoomByCode, getRoomSnapshot, isMember } from '@/lib/rooms'
import { getCurrentUser } from '@/lib/session'
import { normalizeRoomCode, validateMessage } from '@/lib/validation'

export const dynamic = 'force-dynamic'

async function authorize(params: Promise<{ code: string }>) {
  const user = await getCurrentUser()
  if (!user) return { error: NextResponse.json({ error: 'Not signed in' }, { status: 401 }) }
  const code = normalizeRoomCode((await params).code)
  const room = code ? await getRoomByCode(code) : null
  if (!room) return { error: NextResponse.json({ error: 'Room not found' }, { status: 404 }) }
  if (!(await isMember(room.id, user.id)))
    return { error: NextResponse.json({ error: 'Not a member' }, { status: 403 }) }
  return { user, room }
}

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const auth = await authorize(params)
  if ('error' in auth) return auth.error
  const snapshot = await getRoomSnapshot(auth.room, auth.user.id)
  return NextResponse.json(snapshot, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const auth = await authorize(params)
  if ('error' in auth) return auth.error

  let payload: unknown
  try {
    payload = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  const result = validateMessage((payload as { body?: unknown })?.body)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 422 })

  const [message] = await db
    .insert(messages)
    .values({
      roomId: auth.room.id,
      userId: auth.user.id,
      authorName: auth.user.displayName,
      body: result.value,
    })
    .returning()

  return NextResponse.json({
    message: {
      id: message.id,
      userId: message.userId,
      authorName: message.authorName,
      body: message.body,
      createdAt: message.createdAt.toISOString(),
    },
  })
}
