import { createHmac, randomInt, timingSafeEqual } from 'node:crypto'

/**
 * Tracking IDs are what customers see and type: `DF-7K3M-9QX2`. Crockford base32 (no I, L, O, U) so
 * they survive being read out over the phone; 40 random bits, always paired with the requester's
 * email (or a signed link), never enough on their own to open a ticket.
 */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

export function generateTrackingId(): string {
  let s = ''
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)]
  return `DF-${s.slice(0, 4)}-${s.slice(4)}`
}

const TRACKING_RE = /^DF-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/

/** Lenient input → canonical ID (case, spaces, missing dashes, I/L→1, O→0), or null. */
export function normalizeTrackingId(input: unknown): string | null {
  if (typeof input !== 'string') return null
  let s = input.toUpperCase().replace(/[\s_-]+/g, '')
  if (s.length === 10 && s.startsWith('DF')) s = s.slice(2)
  s = s.replace(/[IL]/g, '1').replace(/O/g, '0')
  if (s.length !== 8) return null
  const id = `DF-${s.slice(0, 4)}-${s.slice(4)}`
  return TRACKING_RE.test(id) ? id : null
}

export const isTrackingId = (v: unknown): v is string => typeof v === 'string' && TRACKING_RE.test(v)

/**
 * Guest access tokens are derived, not stored: HMAC(secret, ticketId:version). The same link can be
 * re-sent at any time, and bumping the ticket's `accessVersion` revokes every link issued before.
 */
export function accessToken(secret: string, ticketId: string, version: number): string {
  return createHmac('sha256', `${secret}:ticket-access`)
    .update(`${ticketId}:${version}`)
    .digest('base64url')
    .slice(0, 32)
}

export function verifyAccessToken(
  secret: string,
  ticketId: string,
  version: number,
  token: string,
): boolean {
  const expected = Buffer.from(accessToken(secret, ticketId, version))
  const given = Buffer.from(String(token))
  return expected.length === given.length && timingSafeEqual(expected, given)
}

/** `<trackingId>.<token>` as carried in the `?t=` parameter of emailed links. */
export function parseAccessParam(value: unknown): { trackingId: string; token: string } | null {
  if (typeof value !== 'string' || value.length > 100) return null
  const dot = value.indexOf('.')
  if (dot < 0) return null
  const trackingId = normalizeTrackingId(value.slice(0, dot))
  const token = value.slice(dot + 1)
  if (!trackingId || !/^[A-Za-z0-9_-]{32}$/.test(token)) return null
  return { trackingId, token }
}

export const accessParam = (trackingId: string, token: string) => `${trackingId}.${token}`
