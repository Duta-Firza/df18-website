import { createHmac, timingSafeEqual } from 'node:crypto'
import { signRequest } from './hmac'

/**
 * Ask the public site to drop cached content for these tags (POST /api/internal/revalidate, HMAC-signed).
 * Used by the admin after edits and by the worker after scheduled publishes. Never throws.
 */
export async function revalidateWeb(tags: string[]): Promise<boolean> {
  const secret = process.env.REVALIDATE_SECRET
  const base = process.env.REVALIDATE_URL ?? process.env.WEB_URL
  if (!secret || !base || !tags.length) return false
  const body = JSON.stringify({ tags: [...new Set(tags)] })
  try {
    const res = await fetch(`${base.replace(/\/+$/, '')}/api/internal/revalidate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-df18-signature': signRequest(secret, body) },
      body,
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) console.error(`[revalidate] ${res.status} ${await res.text()}`)
    return res.ok
  } catch (error) {
    console.error('[revalidate] failed', error)
    return false
  }
}

/** Signed, short-lived token for previewing a draft at `path` on the public site. */
export function signPreview(secret: string, path: string, ttlSeconds = 600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const sig = createHmac('sha256', secret).update(`preview|${path}|${exp}`).digest('hex')
  return { exp, sig }
}

export function verifyPreview(secret: string | undefined, path: string, exp: number, sig: string) {
  if (!secret || !Number.isFinite(exp) || exp < Date.now() / 1000) return false
  const expected = Buffer.from(createHmac('sha256', secret).update(`preview|${path}|${exp}`).digest('hex'))
  const given = Buffer.from(sig)
  return expected.length === given.length && timingSafeEqual(expected, given)
}
