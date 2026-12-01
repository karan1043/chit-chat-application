export const MAX_MESSAGE_LENGTH = 2000
export const MAX_NAME_LENGTH = 32
export const MAX_ROOM_NAME_LENGTH = 48
export const MAX_ROOM_DESCRIPTION_LENGTH = 160
export const MAX_ROOM_MEMBERS = 20

// Pictographs, flags, keycaps and variation selectors. Typographic symbols
// such as (c), (r) and TM are allowed because they appear in business writing.
const EMOJI_PATTERN = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u20E3\uFE0F]/u
const ALLOWED_SYMBOLS = /[\u00A9\u00AE\u2122]/g

export function containsEmoji(value: string) {
  return EMOJI_PATTERN.test(value.replace(ALLOWED_SYMBOLS, ''))
}

function collapseWhitespace(value: string) {
  return value.replace(/\s+/g, ' ').trim()
}

type Result = { ok: true; value: string } | { ok: false; error: string }

export function validateDisplayName(raw: unknown): Result {
  const value = collapseWhitespace(String(raw ?? ''))
  if (value.length < 2) return { ok: false, error: 'Name must be at least 2 characters.' }
  if (value.length > MAX_NAME_LENGTH)
    return { ok: false, error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.` }
  if (containsEmoji(value)) return { ok: false, error: 'Emojis are not allowed in names.' }
  return { ok: true, value }
}

export function validateRoomName(raw: unknown): Result {
  const value = collapseWhitespace(String(raw ?? ''))
  if (value.length < 3) return { ok: false, error: 'Room name must be at least 3 characters.' }
  if (value.length > MAX_ROOM_NAME_LENGTH)
    return { ok: false, error: `Room name must be ${MAX_ROOM_NAME_LENGTH} characters or fewer.` }
  if (containsEmoji(value)) return { ok: false, error: 'Emojis are not allowed in room names.' }
  return { ok: true, value }
}

export function validateRoomDescription(raw: unknown): Result {
  const value = collapseWhitespace(String(raw ?? ''))
  if (value.length > MAX_ROOM_DESCRIPTION_LENGTH)
    return {
      ok: false,
      error: `Description must be ${MAX_ROOM_DESCRIPTION_LENGTH} characters or fewer.`,
    }
  if (containsEmoji(value)) return { ok: false, error: 'Emojis are not allowed.' }
  return { ok: true, value }
}

export function validateMessage(raw: unknown): Result {
  const value = String(raw ?? '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  if (!value) return { ok: false, error: 'Message cannot be empty.' }
  if (value.length > MAX_MESSAGE_LENGTH)
    return { ok: false, error: `Messages are limited to ${MAX_MESSAGE_LENGTH} characters.` }
  if (containsEmoji(value))
    return { ok: false, error: 'Chit Chat is text-only. Please remove emojis and stickers.' }
  return { ok: true, value }
}

const CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/

export function normalizeRoomCode(raw: unknown) {
  const value = String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  return CODE_PATTERN.test(value) ? value : null
}

export function safeNextPath(raw: unknown) {
  const value = String(raw ?? '')
  return /^\/room\/[A-Z0-9]{6}$/.test(value) ? value : '/'
}
