import { and, asc, desc, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { chatUsers, messages, roomMembers, rooms } from '@/lib/db/schema'
import type { ChatMember, ChatMessage, RoomSnapshot, RoomSummary } from '@/lib/types'

const HISTORY_LIMIT = 300
const ONLINE_WINDOW_MS = 20_000

export async function getRoomByCode(code: string) {
  const [room] = await db.select().from(rooms).where(eq(rooms.code, code)).limit(1)
  return room ?? null
}

export async function isMember(roomId: string, userId: string) {
  const [row] = await db
    .select({ userId: roomMembers.userId })
    .from(roomMembers)
    .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)))
    .limit(1)
  return Boolean(row)
}

export async function countMembers(roomId: string) {
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(roomMembers)
    .where(eq(roomMembers.roomId, roomId))
  return row?.count ?? 0
}

export async function touchMember(roomId: string, userId: string) {
  await db
    .update(roomMembers)
    .set({ lastSeenAt: new Date() })
    .where(and(eq(roomMembers.roomId, roomId), eq(roomMembers.userId, userId)))
}

export async function getUserRooms(userId: string): Promise<RoomSummary[]> {
  const rows = await db
    .select({
      code: rooms.code,
      name: rooms.name,
      description: rooms.description,
      maxMembers: rooms.maxMembers,
      role: roomMembers.role,
      memberCount: sql<number>`(select count(*)::int from room_members m where m.room_id = ${rooms.id})`,
      lastMessageAt: sql<string | null>`(select max(created_at) from messages x where x.room_id = ${rooms.id})`,
    })
    .from(roomMembers)
    .innerJoin(rooms, eq(rooms.id, roomMembers.roomId))
    .where(eq(roomMembers.userId, userId))
    .orderBy(desc(roomMembers.joinedAt))

  return rows.map((r) => ({
    ...r,
    lastMessageAt: r.lastMessageAt ? new Date(r.lastMessageAt).toISOString() : null,
  }))
}

export async function getRoomSnapshot(
  room: { id: string; code: string; name: string; description: string; maxMembers: number },
  userId: string,
): Promise<RoomSnapshot> {
  await touchMember(room.id, userId)

  const [recent, memberRows] = await Promise.all([
    db
      .select({
        id: messages.id,
        userId: messages.userId,
        authorName: messages.authorName,
        body: messages.body,
        createdAt: messages.createdAt,
      })
      .from(messages)
      .where(eq(messages.roomId, room.id))
      .orderBy(desc(messages.id))
      .limit(HISTORY_LIMIT),
    db
      .select({
        id: roomMembers.userId,
        displayName: chatUsers.displayName,
        role: roomMembers.role,
        lastSeenAt: roomMembers.lastSeenAt,
      })
      .from(roomMembers)
      .innerJoin(chatUsers, eq(chatUsers.id, roomMembers.userId))
      .where(eq(roomMembers.roomId, room.id))
      .orderBy(asc(roomMembers.joinedAt)),
  ])

  const now = Date.now()
  const members: ChatMember[] = memberRows.map((m) => ({
    id: m.id,
    displayName: m.displayName,
    role: m.role === 'owner' ? 'owner' : 'member',
    online: now - m.lastSeenAt.getTime() < ONLINE_WINDOW_MS,
  }))

  const history: ChatMessage[] = recent.reverse().map((m) => ({
    id: m.id,
    userId: m.userId,
    authorName: m.authorName,
    body: m.body,
    createdAt: m.createdAt.toISOString(),
  }))

  return {
    room: {
      code: room.code,
      name: room.name,
      description: room.description,
      maxMembers: room.maxMembers,
    },
    members,
    messages: history,
  }
}

export async function addMemberIfSpace(roomId: string, userId: string) {
  const result = await db.execute(sql`
    insert into room_members (room_id, user_id)
    select r.id, ${userId}::uuid from rooms r
    where r.id = ${roomId}::uuid
      and (select count(*) from room_members m where m.room_id = r.id) < r.max_members
    on conflict do nothing
    returning room_id
  `)
  return result.rows.length > 0
}
