import { describe, expect, it } from 'vitest'
import { rollupDay, type RawEvent, type RollupDoc } from './rollup'

const at = (hhmm: string) => new Date(`2026-10-16T${hhmm}:00+07:00`)
const ev = (vid: string, hhmm: string, type: RawEvent['type'], path: string, extra: Partial<RawEvent> = {}): RawEvent => ({
  ts: at(hhmm), site: 'corporate', locale: 'id', type, path, vid, device: 'desktop', browser: 'Chrome', os: 'Windows', country: 'ID', ...extra,
})

const events: RawEvent[] = [
  // Visitor A: Google → 3 pages, engaged; second visit after 45 min → bounce
  ev('a', '09:00', 'p', '/', { ref: 'google.com', utm: { s: 'newsletter', m: 'email', c: 'q4' } }),
  ev('a', '09:01', 'e', '/', { dur: 40_000 }),
  ev('a', '09:02', 'p', '/about'),
  ev('a', '09:05', 'p', '/contact'),
  ev('a', '09:06', 'v', '/contact', { name: 'contact_submitted' }),
  ev('a', '09:06', 'o', '/contact', { name: 'first.org/tlp' }),
  ev('a', '09:51', 'p', '/about', { ref: 'linkedin.com' }),
  ev('a', '09:51', 'e', '/about', { dur: 3_000 }),
  // Visitor B: direct, single page with long engagement (not a bounce), English
  ev('b', '10:00', 'p', '/', { locale: 'en', device: 'mobile', browser: 'Safari', os: 'iOS', country: 'SG' }),
  ev('b', '10:00', 'e', '/', { locale: 'en', dur: 25_000 }),
  // Visitor C: CSIRT host, bounce, unknown country
  ev('c', '23:30', 'p', '/rfc2350', { site: 'csirt', country: null }),
]

const find = (docs: RollupDoc[], site: string, locale: string, dim: string, key = '') =>
  docs.find((d) => d.site === site && d.locale === locale && d.dim === dim && d.key === key)

describe('rollupDay', () => {
  const docs = rollupDay('2026-10-16', events)

  it('totals match the raw events', () => {
    const total = find(docs, '*', '*', 'total')!
    expect(total.pageviews).toBe(events.filter((e) => e.type === 'p').length)
    expect(total.visitors).toBe(new Set(events.filter((e) => e.type === 'p').map((e) => e.vid)).size)
    expect(total.visits).toBe(4) // A twice (45 min gap), B, C
    expect(total.bounces).toBe(2) // A's second visit (3 s) and C
    expect(total.duration).toBe(68_000)
    expect(total.events).toBe(1)
  })

  it('splits by scope with exact unique visitors', () => {
    expect(find(docs, 'corporate', '*', 'total')).toMatchObject({ visitors: 2, visits: 3, pageviews: 5 })
    expect(find(docs, 'csirt', '*', 'total')).toMatchObject({ visitors: 1, visits: 1, pageviews: 1, bounces: 1 })
    expect(find(docs, '*', 'en', 'total')).toMatchObject({ visitors: 1, visits: 1, pageviews: 1, bounces: 0 })
    expect(find(docs, 'corporate', 'id', 'total')).toMatchObject({ visitors: 1, visits: 2, pageviews: 4 })
    // Per-scope totals add up across sites (visitors don't overlap here)
    const sites = docs.filter((d) => d.dim === 'total' && d.locale === '*' && d.site !== '*')
    expect(sites.reduce((n, d) => n + d.pageviews, 0)).toBe(find(docs, '*', '*', 'total')!.pageviews)
  })

  it('attributes pages, entries, sources and time', () => {
    expect(find(docs, '*', '*', 'page', '/')).toMatchObject({ pageviews: 2, visitors: 2, entries: 2, bounces: 0, duration: 65_000 })
    expect(find(docs, '*', '*', 'page', '/about')).toMatchObject({ pageviews: 2, visitors: 1, entries: 1, bounces: 1 })
    expect(find(docs, '*', '*', 'referrer', 'google.com')).toMatchObject({ visits: 1, pageviews: 3, bounces: 0 })
    expect(find(docs, '*', '*', 'referrer', 'linkedin.com')).toMatchObject({ visits: 1, bounces: 1 })
    expect(find(docs, '*', '*', 'referrer', '(direct)')).toMatchObject({ visits: 2, visitors: 2 })
    expect(find(docs, '*', '*', 'utm_source', 'newsletter')).toMatchObject({ visits: 1 })
    expect(find(docs, '*', '*', 'country', '??')).toMatchObject({ visits: 1 })
    expect(find(docs, '*', '*', 'device', 'mobile')).toMatchObject({ visitors: 1, visits: 1 })
    expect(find(docs, '*', '*', 'event', 'contact_submitted')).toMatchObject({ events: 1, visitors: 1 })
    expect(find(docs, '*', '*', 'outbound', 'first.org/tlp')).toMatchObject({ events: 1 })
    expect(find(docs, '*', '*', 'hour', '09')).toMatchObject({ pageviews: 4, visits: 2, visitors: 1 })
    expect(find(docs, '*', '*', 'hour', '23')).toMatchObject({ pageviews: 1, visits: 1 })
  })

  it('always emits a total row, also for an empty day', () => {
    expect(rollupDay('2026-10-17', [])).toEqual([
      { day: '2026-10-17', site: '*', locale: '*', dim: 'total', key: '', visitors: 0, visits: 0, pageviews: 0, entries: 0, bounces: 0, duration: 0, events: 0 },
    ])
  })
})
