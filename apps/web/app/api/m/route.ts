import { buildEvent, MAX_BEACON_BYTES, recordEvent } from '@df18/analytics/ingest'
import { getClientIp } from '@df18/security/client-ip'
import { after, type NextRequest } from 'next/server'
import { CSIRT_URL, WEB_URL } from '@/lib/env'

const webHost = new URL(WEB_URL).host
const csirtHost = CSIRT_URL ? new URL(CSIRT_URL).host : null
const trustProxy = Number(process.env.TRUST_PROXY_HOPS ?? 0) > 0

/** Same answer for accepted and dropped beacons; never sets cookies. */
const done = () => new Response(null, { status: 202, headers: { 'Cache-Control': 'no-store' } })

/**
 * First-party analytics beacon (public/js/m.js). Answers at once; validation, filtering and the
 * database write happen after the response (@df18/analytics/ingest). The client IP is only used in
 * memory for the daily visitor hash, country lookup and staff exclusions.
 */
export async function POST(request: NextRequest) {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BEACON_BYTES) return done()
  const body = await request.text().catch(() => '')
  const headers = request.headers
  const host = (trustProxy && headers.get('x-forwarded-host')) || headers.get('host') || webHost
  after(async () => {
    try {
      const result = await buildEvent({
        body,
        ip: getClientIp(headers),
        userAgent: headers.get('user-agent') ?? '',
        host,
        origin: headers.get('origin'),
        headers,
        hosts: { web: webHost, csirt: csirtHost },
        trustProxyHeaders: trustProxy,
      })
      if (result.ok) await recordEvent(result.event)
    } catch (error) {
      console.error('[analytics] ingest failed', error instanceof Error ? error.message : error)
    }
  })
  return done()
}
