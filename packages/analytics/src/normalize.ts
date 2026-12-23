/**
 * Everything the beacon sends is reduced before storage: paths lose query strings and fragments and
 * have identifiers masked (tracking IDs, tokens, emails), referrers become a bare host, UTM values and
 * custom event fields are bounded. Nothing typed by visitors other than UTM tags is kept.
 */
const MAX_PATH = 200

const TRACKING_ID = /^DF-[0-9A-Z]{4}-[0-9A-Z]{4}$/i
const LONG_TOKEN = /^[A-Za-z0-9_-]{24,}$/
const HEX_ID = /^[a-f0-9]{16,}$/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const EMAIL = /@/

function maskSegment(segment: string): string {
  let s = segment
  try {
    s = decodeURIComponent(segment)
  } catch {
    // keep as-is
  }
  if (TRACKING_ID.test(s)) return ':ticket'
  if (EMAIL.test(s)) return ':email'
  if (UUID.test(s) || HEX_ID.test(s)) return ':id'
  if (LONG_TOKEN.test(s) && /\d/.test(s)) return ':token'
  if (s.length > 80) return ':long'
  return segment
}

/** Raw `location.pathname` → `{ path, locale }` (the `/en` prefix becomes the locale). */
export function normalizePath(raw: unknown): { path: string; locale: 'id' | 'en' } | null {
  if (typeof raw !== 'string' || !raw.startsWith('/') || raw.length > 2048) return null
  let path = raw.split(/[?#]/)[0]!.replace(/\/{2,}/g, '/')
  let locale: 'id' | 'en' = 'id'
  if (path === '/en' || path.startsWith('/en/')) {
    locale = 'en'
    path = path.slice(3) || '/'
  }
  path = path
    .split('/')
    .map((seg, i) => (i === 0 || !seg ? seg : maskSegment(seg)))
    .join('/')
  if (path.length > 1) path = path.replace(/\/+$/, '')
  return { path: path.slice(0, MAX_PATH) || '/', locale }
}

const cleanHost = (host: string) => host.toLowerCase().replace(/^www\./, '')

/** External referrer → host (no path, no query); null for direct traffic and our own hosts. */
export function referrerHost(raw: unknown, ownHosts: string[]): string | null {
  if (typeof raw !== 'string' || !raw || raw.length > 2048) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    const host = cleanHost(url.hostname)
    if (ownHosts.some((own) => cleanHost(own.split(':')[0]!) === host)) return null
    return host.slice(0, 100)
  } catch {
    return null
  }
}

/** Outbound link → "host/path" (no query); null for our own hosts or non-web links. */
export function outboundTarget(raw: unknown, ownHosts: string[]): string | null {
  if (typeof raw !== 'string' || raw.length > 2048) return null
  try {
    const url = new URL(raw)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    const host = cleanHost(url.hostname)
    if (ownHosts.some((own) => cleanHost(own.split(':')[0]!) === host)) return null
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/+$/, '')
    return `${host}${path}`.slice(0, 200)
  } catch {
    return null
  }
}

const UTM_KEYS = ['s', 'm', 'c', 't', 'n'] as const
export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>

const cleanText = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\p{Cc}/gu, '').trim().slice(0, max) || undefined : undefined

/** `{s: source, m: medium, c: campaign, t: term, n: content}` with bounded, lower-cased values. */
export function cleanUtm(raw: unknown): Utm | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const out: Utm = {}
  for (const k of UTM_KEYS) {
    const v = cleanText((raw as Record<string, unknown>)[k], 100)
    if (v) out[k] = v.toLowerCase()
  }
  return Object.keys(out).length ? out : undefined
}

/** Custom event names: letters, digits and `_ . : -`, up to 48 characters. */
export function cleanEventName(raw: unknown): string | null {
  return typeof raw === 'string' && /^[A-Za-z0-9_.:-]{1,48}$/.test(raw) ? raw.toLowerCase() : null
}

/** Up to 5 short scalar properties per custom event. */
export function cleanProps(raw: unknown): Record<string, string> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>).slice(0, 5)) {
    if (!/^[A-Za-z0-9_]{1,32}$/.test(k)) continue
    if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
      const s = cleanText(String(v), 100)
      if (s) out[k] = s
    }
  }
  return Object.keys(out).length ? out : undefined
}
