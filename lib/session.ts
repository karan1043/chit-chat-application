import { createHash, randomBytes } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { cache } from 'react'
import { db } from '@/lib/db'
import { chatUsers } from '@/lib/db/schema'

const SESSION_COOKIE = 'chitchat_session'
const ONE_YEAR = 60 * 60 * 24 * 365

export type CurrentUser = { id: string; displayName: string }

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const [user] = await db
    .select({ id: chatUsers.id, displayName: chatUsers.displayName })
    .from(chatUsers)
    .where(eq(chatUsers.tokenHash, hashToken(token)))
    .limit(1)
  return user ?? null
})

export async function createSession(displayName: string) {
  const token = randomBytes(32).toString('base64url')
  const [user] = await db
    .insert(chatUsers)
    .values({ displayName, tokenHash: hashToken(token) })
    .returning({ id: chatUsers.id, displayName: chatUsers.displayName })

  const isDev = process.env.NODE_ENV === 'development'
  ;(await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    // The v0 preview renders inside a cross-site iframe during development.
    sameSite: isDev ? 'none' : 'lax',
    path: '/',
    maxAge: ONE_YEAR,
  })
  return user
}

export async function clearSession() {
  ;(await cookies()).delete(SESSION_COOKIE)
}
