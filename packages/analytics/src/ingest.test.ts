import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Visitor from './visitor'

// No database: settings and the daily salt are stubbed.
const settings = { enabled: true, honorGpc: true, excludedIps: ['10.0.0.0/8'], retentionDays: 90 }
vi.mock('./settings', async () => {
  const { parseIpList } = await import('./ip')
  return { ingestSettings: async () => ({ at: Date.now(), settings, ranges: parseIpList(settings.excludedIps).ranges }) }
})
vi.mock('./visitor', async (importOriginal) => ({ ...(await importOriginal<typeof Visitor>()), dailySalt: async () => 'salt-of-the-day' }))

const { buildEvent } = await import('./ingest')
const { visitorId } = await import('./visitor')

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36'
const IP = '203.0.113.77'
const hosts = { web: 'df18.co.id', csirt: 'csirt.df18.co.id' }
const req = (body: object, extra: Partial<Parameters<typeof buildEvent>[0]> = {}) =>
  buildEvent({
    body: JSON.stringify(body),
    ip: IP,
    userAgent: UA,
    host: 'df18.co.id',
    origin: 'https://df18.co.id',
    headers: new Headers(),
    hosts,
    trustProxyHeaders: false,
    now: new Date('2026-10-16T03:00:00Z'),
    ...extra,
  })

beforeEach(() => {
  settings.enabled = true
  settings.honorGpc = true
})

describe('buildEvent', () => {
  it('reduces a pageview and never keeps the IP or the user agent', async () => {
    const res = await req({ t: 'p', p: '/en/support/tickets/DF-7K3M-9QX2?token=secret', r: 'https://www.google.com/search?q=x', u: { s: 'News', c: 'q4' }, w: 1280 })
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.event).toMatchObject({
      meta: { site: 'corporate', locale: 'en' },
      type: 'p',
      path: '/support/tickets/:ticket',
      ref: 'google.com',
      utm: { s: 'news', c: 'q4' },
      device: 'desktop',
      browser: 'Chrome',
      os: 'Windows',
      vid: visitorId('salt-of-the-day', IP, UA),
    })
    const stored = JSON.stringify(res.event)
    expect(stored).not.toContain(IP)
    expect(stored).not.toContain('203.0.113')
    expect(stored).not.toContain('Mozilla')
    expect(stored).not.toContain('secret')
    expect(stored).not.toContain('search?q')
  })

  it('detects the CSIRT site and handles engagement, outbound and custom events', async () => {
    const csirt = await req({ t: 'p', p: '/rfc2350' }, { host: 'csirt.df18.co.id', origin: 'https://csirt.df18.co.id' })
    expect(csirt.ok && csirt.event.meta.site).toBe('csirt')
    const e = await req({ t: 'e', p: '/about', d: 99_999_999 })
    expect(e.ok && e.event.dur).toBe(30 * 60 * 1000)
    const o = await req({ t: 'o', p: '/csirt', h: 'https://www.first.org/tlp/?x=1' })
    expect(o.ok && o.event.name).toBe('first.org/tlp')
    expect(await req({ t: 'o', p: '/', h: 'https://csirt.df18.co.id/rfc2350' })).toEqual({ ok: false, reason: 'event' })
    const v = await req({ t: 'v', p: '/contact', n: 'Contact_Submitted', o: { interest: 'mdr', email: 'x@y.z'.repeat(40) } })
    expect(v.ok && v.event).toMatchObject({ name: 'contact_submitted', props: { interest: 'mdr' } })
  })

  it('drops what must not be counted', async () => {
    expect(await req({ t: 'p', p: '/' }, { userAgent: 'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/141.0.0.0 Safari/537.36' })).toEqual({ ok: false, reason: 'bot' })
    expect(await req({ t: 'p', p: '/' }, { origin: 'https://evil.example' })).toEqual({ ok: false, reason: 'origin' })
    expect(await req({ t: 'p', p: '/', g: 1 })).toEqual({ ok: false, reason: 'gpc' })
    expect(await req({ t: 'p', p: '/' }, { headers: new Headers({ 'sec-gpc': '1' }) })).toEqual({ ok: false, reason: 'gpc' })
    expect(await req({ t: 'p', p: '/' }, { headers: new Headers({ cookie: 'a=1; __prerender_bypass=abc' }) })).toEqual({ ok: false, reason: 'preview' })
    expect(await req({ t: 'p', p: '/' }, { ip: '10.1.2.3' })).toEqual({ ok: false, reason: 'excluded' })
    expect(await req({ t: 'x', p: '/' })).toEqual({ ok: false, reason: 'payload' })
    expect(await req({ t: 'p', p: 'https://df18.co.id/' })).toEqual({ ok: false, reason: 'path' })
    settings.enabled = false
    expect(await req({ t: 'p', p: '/' })).toEqual({ ok: false, reason: 'disabled' })
    settings.enabled = true
    settings.honorGpc = false
    expect((await req({ t: 'p', p: '/', g: 1 })).ok).toBe(true)
  })

  it('rate-limits a single visitor', async () => {
    const results = await Promise.all(Array.from({ length: 130 }, () => req({ t: 'p', p: '/' }, { ip: '198.51.100.9' })))
    expect(results.filter((r) => !r.ok && r.reason === 'rate').length).toBe(10)
  })
})
