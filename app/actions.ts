'use server'

import { randomInt } from 'node:crypto'
import { and, eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { chatUsers, roomMembers, rooms } from '@/lib/db/schema'
import { addMemberIfSpace, getRoomByCode, isMember } from '@/lib/rooms'
import { clearSession, createSession, getCurrentUser } from '@/lib/session'
import type { FormState } from '@/lib/types'
import {
  MAX_ROOM_MEMBERS,
  normalizeRoomCode,
  safeNextPath,
  validateDisplayName,
  validateRoomDescription,
  validateRoomName,
} from '@/lib/validation'

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateRoomCode() {
  return Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('')
}

async function requireUser() {
  const user = await getCurrentUser()
  if (!user) redirect('/')
  return user
}

export async function startSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = validateDisplayName(formData.get('displayName'))
  if (!name.ok) return { error: name.error }

  const existing = await getCurrentUser()
  if (existing) {
    await db.update(chatUsers).set({ displayName: name.value }).where(eq(chatUsers.id, existing.id))
  } else {
    await createSession(name.value)
  }
  redirect(safeNextPath(formData.get('next')))
}

export async function renameUser(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const name = validateDisplayName(formData.get('displayName'))
  if (!name.ok) return { error: name.error }
  await db.update(chatUsers).set({ displayName: name.value }).where(eq(chatUsers.id, user.id))
  revalidatePath('/', 'layout')
  return {}
}

export async function signOut() {
  await clearSession()
  redirect('/')
}

export async function createRoom(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const name = validateRoomName(formData.get('name'))
  if (!name.ok) return { error: name.error }
  const description = validateRoomDescription(formData.get('description'))
  if (!description.ok) return { error: description.error }

  let code = ''
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateRoomCode()
    const [inserted] = await db
      .insert(rooms)
      .values({
        code: candidate,
        name: name.value,
        description: description.value,
        createdBy: user.id,
        maxMembers: MAX_ROOM_MEMBERS,
      })
      .onConflictDoNothing({ target: rooms.code })
      .returning({ id: rooms.id })
    if (inserted) {
      await db.insert(roomMembers).values({ roomId: inserted.id, userId: user.id, role: 'owner' })
      code = candidate
      break
    }
  }
  if (!code) return { error: 'Could not create the room. Please try again.' }
  redirect(`/room/${code}`)
}

export async function joinRoom(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser()
  const code = normalizeRoomCode(formData.get('code'))
  if (!code) return { error: 'Enter a valid 6-character room code.' }

  const room = await getRoomByCode(code)
  if (!room) return { error: 'No room found with that code.' }

  if (!(await isMember(room.id, user.id))) {
    const added = await addMemberIfSpace(room.id, user.id)
    if (!added && !(await isMember(room.id, user.id))) {
      return { error: `This room is full (${room.maxMembers} members max).` }
    }
  }
  redirect(`/room/${code}`)
}

export async function leaveRoom(formData: FormData) {
  const user = await requireUser()
  const code = normalizeRoomCode(formData.get('code'))
  if (!code) redirect('/')
  const room = await getRoomByCode(code)
  if (room) {
    await db
      .delete(roomMembers)
      .where(and(eq(roomMembers.roomId, room.id), eq(roomMembers.userId, user.id)))
  }
  redirect('/')
}
