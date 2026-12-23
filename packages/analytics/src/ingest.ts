import { connectDb } from '@df18/db'
import { AnalyticsEventModel } from '@df18/db/models'
import { browserOf, deviceOf, isBot, osOf } from './classify'
import { countryOf } from './geo'
import { ipInRanges } from './ip'
import { cleanEventName, cleanProps, cleanUtm, normalizePath, outboundTarget, referrerHost, type Utm } from './normalize'
import { ingestSettings } from './settings'
import { MAX_ENGAGEMENT_MS } from './rollup'
import { dailySalt, visitorId } from './visitor'

/**
 * Beacon ingestion (`POST /api/m` on the public site). The request is answered immediately; the event
 * is validated, filtered and reduced here, then written in small batches. What is stored: time, site,
 * locale, normalized path, daily visitor hash, referrer host, UTM tags, country code, device/browser/OS
 * family and event fields. Never stored: IP address, full user agent, query strings, cookies.
 */

export const MAX_BEACON_BYTES = 2048

export type BeaconPayload = {
  /** p = pageview, e = engagement, o = outbound click, v = custom event */
  t: 'p' | 'e' | 'o' | 'v'
  /** location.pathname */
  p: string
  /** document.referrer (pageviews) */
  r?: string
  /** UTM tags {s, m, c, t, n} */
  u?: unknown
  /** engaged ms (engagement) */
  d?: number
  /** custom event name */
  n?: string
  /** outbound href */
  h?: string
  /** custom event properties */
  o?: unknown
  /** Global Privacy Control */
  g?: number
  /** window width */
  w?: number
}

export function parseBeacon(text: string): BeaconPayload | null {
  if (!text || text.length > MAX_BEACON_BYTES) return null
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return null
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  if (!['p', 'e', 'o', 'v'].includes(r.t as string) || typeof r.p !== 'string') return null
  return r as BeaconPayload
}

export type AnalyticsEventDoc = {
  ts: Date
  meta: { site: 'corporate' | 'csirt'; locale: 'id' | 'en' }
  type: BeaconPayload['t']
  path: string
  vid: string
  ref?: string
  utm?: Utm
  country?: string
  device: string
  browser: string
  os: string
  dur?: number
  name?: string
  props?: Record<string, string>
}

export type IngestRequest = {
  body: string
  ip: string
  userAgent: string
  /** Host the beacon was posted to (e.g. "csirt.df18.co.id"). */
  host: string
  origin: string | null
  headers: Headers
  /** Host names (with port) of the public sites. */
  hosts: { web: string; csirt: string | null }
  /** Only trust CDN country headers behind a known proxy. */
  trustProxyHeaders: boolean
  now?: Date
}

export type DropReason = 'payload' | 'origin' | 'disabled' | 'gpc' | 'excluded' | 'bot' | 'preview' | 'rate' | 'path' | 'event'
export type IngestResult = { ok: true; event: AnalyticsEventDoc } | { ok: false; reason: DropReason }

// Per-process limiter (keeps the hot path off the database): 120 events/minute per IP + browser.
const RATE_LIMIT = 120
const globalForIngest = globalThis as typeof globalThis & {
  __df18Rate?: Map<string, { count: number; reset: number }>
  __df18Queue?: { docs: AnalyticsEventDoc[]; waiters: (() => void)[]; timer: ReturnType<typeof setTimeout> | null }
}
const rate = (globalForIngest.__df18Rate ??= new Map())

function allow(key: string, now: number) {
  if (rate.size > 20_000) for (const [k, v] of rate) if (v.reset < now) rate.delete(k)
  const entry = rate.get(key)
  if (!entry || entry.reset < now) {
    rate.set(key, { count: 1, reset: now + 60_000 })
    return true
  }
  entry.count++
  return entry.count <= RATE_LIMIT
}

const hostOf = (url: string | null) => {
  if (!url) return null
  try {
    return new URL(url).host.toLowerCase()
  } catch {
    return null
  }
}

/** Validate, filter and reduce one beacon. Pure apart from settings/salt lookups. */
export async function buildEvent(req: IngestRequest): Promise<IngestResult> {
  const now = req.now ?? new Date()
  const payload = parseBeacon(req.body)
  if (!payload) return { ok: false, reason: 'payload' }

  const host = req.host.toLowerCase()
  const own = [req.hosts.web, req.hosts.csirt].filter((h): h is string => Boolean(h)).map((h) => h.toLowerCase())
  const origin = hostOf(req.origin)
  if (origin && !own.includes(origin)) return { ok: false, reason: 'origin' }
  if (isBot(req.userAgent)) return { ok: false, reason: 'bot' }
  // Editors previewing drafts (Next.js draft mode) are not visitors.
  if (/(?:^|;\s*)__prerender_bypass=/.test(req.headers.get('cookie') ?? '')) return { ok: false, reason: 'preview' }

  const { settings, ranges } = await ingestSettings(now.getTime())
  if (!settings.enabled) return { ok: false, reason: 'disabled' }
  if (settings.honorGpc && (payload.g === 1 || req.headers.get('sec-gpc') === '1')) return { ok: false, reason: 'gpc' }
  if (ipInRanges(req.ip, ranges)) return { ok: false, reason: 'excluded' }
  if (!allow(`${req.ip}\u0000${req.userAgent}`, now.getTime())) return { ok: false, reason: 'rate' }

  const normalized = normalizePath(payload.p)
  if (!normalized) return { ok: false, reason: 'path' }

  const event: AnalyticsEventDoc = {
    ts: now,
    meta: { site: req.hosts.csirt && host === req.hosts.csirt.toLowerCase() ? 'csirt' : 'corporate', locale: normalized.locale },
    type: payload.t,
    path: normalized.path,
    vid: visitorId(await dailySalt(now), req.ip, req.userAgent),
    device: deviceOf(req.userAgent, typeof payload.w === 'number' ? payload.w : undefined),
    browser: browserOf(req.userAgent),
    os: osOf(req.userAgent),
  }
  const country = countryOf(req.ip, req.trustProxyHeaders ? req.headers : new Headers())
  if (country) event.country = country

  if (payload.t === 'p') {
    const ref = referrerHost(payload.r, own)
    if (ref) event.ref = ref
    const utm = cleanUtm(payload.u)
    if (utm) event.utm = utm
  } else if (payload.t === 'e') {
    const dur = Number(payload.d)
    if (!Number.isFinite(dur) || dur <= 0) return { ok: false, reason: 'event' }
    event.dur = Math.round(Math.min(dur, MAX_ENGAGEMENT_MS))
  } else if (payload.t === 'o') {
    const target = outboundTarget(payload.h, own)
    if (!target) return { ok: false, reason: 'event' }
    event.name = target
  } else {
    const name = cleanEventName(payload.n)
    if (!name) return { ok: false, reason: 'event' }
    event.name = name
    const props = cleanProps(payload.o)
    if (props) event.props = props
  }
  return { ok: true, event }
}

// ---------------------------------------------------------------------------------------------
// Batched writes

const queue = (globalForIngest.__df18Queue ??= { docs: [], waiters: [], timer: null })
const BATCH = 50
const FLUSH_MS = 1000

/** Write everything queued so far. */
export async function flushEvents() {
  if (queue.timer) clearTimeout(queue.timer)
  queue.timer = null
  const docs = queue.docs.splice(0)
  const waiters = queue.waiters.splice(0)
  if (docs.length) {
    try {
      await connectDb()
      await AnalyticsEventModel.insertMany(docs, { ordered: false, lean: true })
    } catch (error) {
      console.error('[analytics] write failed', error instanceof Error ? error.message : error)
    }
  }
  for (const done of waiters) done()
}

/** Queue an event; resolves once its batch is written (≤ 1 s or 50 events). */
export function recordEvent(doc: AnalyticsEventDoc): Promise<void> {
  queue.docs.push(doc)
  const written = new Promise<void>((resolve) => queue.waiters.push(resolve))
  if (queue.docs.length >= BATCH) void flushEvents()
  else queue.timer ??= setTimeout(() => void flushEvents(), FLUSH_MS)
  return written
}
