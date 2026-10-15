import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Request signing for internal endpoints (admin → web revalidation, cron triggers).
 * Header format: `t=<unix seconds>,v1=<hex hmac-sha256 of "<t>.<body>">`.
 */
export function signRequest(secret: string, body: string, now = Date.now()): string {
  const t = Math.floor(now / 1000)
  const v1 = createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')
  return `t=${t},v1=${v1}`
}

export function verifyRequest(
  secret: string | undefined,
  header: string | null,
  body: string,
  { toleranceSeconds = 300, now = Date.now() } = {},
): boolean {
  if (!secret || !header) return false
  const parts = Object.fromEntries(
    header.split(',').map((p) => p.split('=', 2) as [string, string]),
  )
  const t = Number(parts.t)
  if (!Number.isFinite(t) || !parts.v1) return false
  if (Math.abs(Math.floor(now / 1000) - t) > toleranceSeconds) return false
  const expected = Buffer.from(createHmac('sha256', secret).update(`${t}.${body}`).digest('hex'))
  const given = Buffer.from(parts.v1)
  return expected.length === given.length && timingSafeEqual(expected, given)
}
