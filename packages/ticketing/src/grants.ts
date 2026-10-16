import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Guests open their tickets through an emailed link; the link is exchanged once for this signed,
 * HttpOnly cookie so the token doesn't stay in the address bar or browser history. The cookie lists
 * the ticket ids this browser may open (most recent first) and expires as a whole.
 */
export const GRANT_COOKIE = 'df18_support_access'
export const GRANT_TTL_SECONDS = 30 * 24 * 60 * 60
const MAX_GRANTS = 20

type Payload = { t: string[]; exp: number }

const sign = (secret: string, data: string) =>
  createHmac('sha256', `${secret}:support-grants`).update(data).digest('base64url')

export function encodeGrants(secret: string, ticketIds: string[], now = Date.now()): string {
  const unique = [...new Set(ticketIds)].slice(0, MAX_GRANTS)
  const data = Buffer.from(
    JSON.stringify({ t: unique, exp: Math.floor(now / 1000) + GRANT_TTL_SECONDS } satisfies Payload),
  ).toString('base64url')
  return `${data}.${sign(secret, data)}`
}

/** Ticket ids from a valid, unexpired cookie; [] for anything else. */
export function decodeGrants(secret: string, value: string | undefined | null, now = Date.now()): string[] {
  if (!value || value.length > 4096) return []
  const dot = value.lastIndexOf('.')
  if (dot <= 0) return []
  const data = value.slice(0, dot)
  const expected = Buffer.from(sign(secret, data))
  const given = Buffer.from(value.slice(dot + 1))
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return []
  try {
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as Payload
    if (!Array.isArray(payload.t) || typeof payload.exp !== 'number') return []
    if (payload.exp * 1000 < now) return []
    return payload.t.filter((id) => typeof id === 'string' && /^[a-f0-9]{24}$/.test(id))
  } catch {
    return []
  }
}

/** Add a ticket to the grants (newest first), keeping the list bounded. */
export function addGrant(existing: string[], ticketId: string): string[] {
  return [ticketId, ...existing.filter((id) => id !== ticketId)].slice(0, MAX_GRANTS)
}
