import { connectDb } from '@df18/db'
import { AnalyticsEventModel, AnalyticsRollupModel } from '@df18/db/models'
import type { Utm } from './normalize'
import { addDays, wibDay, wibDayStart, wibHour } from './time'

/**
 * Daily rollups from raw events. A visit is a visitor's run of events with gaps under 30 minutes
 * (within the WIB day); a bounce is a single-pageview visit with under 10 s of engaged time.
 * Every day is rolled up for 4 scopes: all, per site, per locale, per site+locale (`*` = all), so
 * filtered dashboards count unique visitors exactly.
 */

export type RawEvent = {
  ts: Date
  site: string
  locale: string
  type: 'p' | 'e' | 'o' | 'v'
  path: string
  vid: string
  ref?: string | null
  utm?: Utm | null
  country?: string | null
  device?: string | null
  browser?: string | null
  os?: string | null
  dur?: number | null
  name?: string | null
}

export const rollupDims = [
  'total',
  'hour',
  'page',
  'referrer',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'country',
  'device',
  'browser',
  'os',
  'event',
  'outbound',
] as const
export type RollupDim = (typeof rollupDims)[number]

export type RollupCounts = {
  visitors: number
  visits: number
  pageviews: number
  entries: number
  bounces: number
  duration: number
  events: number
}
export type RollupDoc = { day: string; site: string; locale: string; dim: RollupDim; key: string } & RollupCounts

export const VISIT_GAP_MS = 30 * 60 * 1000
export const MAX_ENGAGEMENT_MS = 30 * 60 * 1000
export const BOUNCE_ENGAGED_MS = 10_000
export const DIRECT = '(direct)'
export const UNKNOWN = '??'

type Acc = { visitors: Set<string>; visits: number; pageviews: number; entries: number; bounces: number; duration: number; events: number }

type Visit = {
  vid: string
  start: Date | null
  last: number
  pageviews: number
  duration: number
  entry: string | null
  ref: string | null
  utm: Utm | null
  country: string | null
  device: string | null
  browser: string | null
  os: string | null
}

function rollupScope(events: RawEvent[]): Map<string, Acc> {
  const accs = new Map<string, Acc>()
  const acc = (dim: RollupDim, key: string) => {
    const id = `${dim}\u0000${key}`
    let a = accs.get(id)
    if (!a) accs.set(id, (a = { visitors: new Set(), visits: 0, pageviews: 0, entries: 0, bounces: 0, duration: 0, events: 0 }))
    return a
  }
  // Every scope has a total row, even on a quiet day.
  acc('total', '')

  const close = (v: Visit | null) => {
    if (!v || !v.pageviews) return
    const bounce = v.pageviews === 1 && v.duration < BOUNCE_ENGAGED_MS ? 1 : 0
    const total = acc('total', '')
    total.visits++
    total.bounces += bounce
    total.duration += v.duration
    acc('hour', wibHour(v.start!)).visits++
    const entry = acc('page', v.entry!)
    entry.entries++
    entry.bounces += bounce
    const attributes: [RollupDim, string | null | undefined][] = [
      ['referrer', v.ref || DIRECT],
      ['utm_source', v.utm?.s],
      ['utm_medium', v.utm?.m],
      ['utm_campaign', v.utm?.c],
      ['country', v.country || UNKNOWN],
      ['device', v.device || UNKNOWN],
      ['browser', v.browser || UNKNOWN],
      ['os', v.os || UNKNOWN],
    ]
    for (const [dim, key] of attributes) {
      if (!key) continue
      const a = acc(dim, key)
      a.visits++
      a.visitors.add(v.vid)
      a.pageviews += v.pageviews
      a.bounces += bounce
      a.duration += v.duration
    }
  }

  const sorted = [...events].sort((a, b) => (a.vid === b.vid ? a.ts.getTime() - b.ts.getTime() : a.vid < b.vid ? -1 : 1))
  let visit: Visit | null = null
  for (const e of sorted) {
    const t = e.ts.getTime()
    if (!visit || visit.vid !== e.vid || t - visit.last > VISIT_GAP_MS) {
      close(visit)
      visit = { vid: e.vid, start: null, last: t, pageviews: 0, duration: 0, entry: null, ref: null, utm: null, country: null, device: null, browser: null, os: null }
    }
    visit.last = t
    if (e.type === 'p') {
      const total = acc('total', '')
      total.pageviews++
      total.visitors.add(e.vid)
      const page = acc('page', e.path)
      page.pageviews++
      page.visitors.add(e.vid)
      const hour = acc('hour', wibHour(e.ts))
      hour.pageviews++
      hour.visitors.add(e.vid)
      if (!visit.pageviews) {
        Object.assign(visit, {
          start: e.ts,
          entry: e.path,
          ref: e.ref ?? null,
          utm: e.utm ?? null,
          country: e.country ?? null,
          device: e.device ?? null,
          browser: e.browser ?? null,
          os: e.os ?? null,
        })
      }
      visit.pageviews++
    } else if (e.type === 'e') {
      const dur = Math.max(0, Math.min(Number(e.dur) || 0, MAX_ENGAGEMENT_MS))
      acc('page', e.path).duration += dur
      visit.duration += dur
    } else if ((e.type === 'v' || e.type === 'o') && e.name) {
      const a = acc(e.type === 'v' ? 'event' : 'outbound', e.name)
      a.events++
      a.visitors.add(e.vid)
      if (e.type === 'v') acc('total', '').events++
    }
  }
  close(visit)
  return accs
}

/** Rollup documents of one day (pure; see tests). */
export function rollupDay(day: string, events: RawEvent[]): RollupDoc[] {
  const scopes = new Map<string, RawEvent[]>([['*\u0000*', []]])
  for (const e of events) {
    for (const scope of ['*\u0000*', `${e.site}\u0000*`, `*\u0000${e.locale}`, `${e.site}\u0000${e.locale}`]) {
      let list = scopes.get(scope)
      if (!list) scopes.set(scope, (list = []))
      list.push(e)
    }
  }
  const docs: RollupDoc[] = []
  for (const [scope, list] of scopes) {
    const [site, locale] = scope.split('\u0000') as [string, string]
    for (const [id, a] of rollupScope(list)) {
      const [dim, key] = id.split('\u0000') as [RollupDim, string]
      docs.push({
        day,
        site,
        locale,
        dim,
        key,
        visitors: a.visitors.size,
        visits: a.visits,
        pageviews: a.pageviews,
        entries: a.entries,
        bounces: a.bounces,
        duration: Math.round(a.duration),
        events: a.events,
      })
    }
  }
  return docs
}

// ---------------------------------------------------------------------------------------------
// Job

type StoredEvent = Omit<RawEvent, 'site' | 'locale'> & { meta?: { site?: string; locale?: string } }

/** Raw events of a WIB day, as RawEvent. */
export async function loadDayEvents(day: string): Promise<RawEvent[]> {
  await connectDb()
  const start = wibDayStart(day)
  const end = wibDayStart(addDays(day, 1))
  const docs = await AnalyticsEventModel.find(
    { ts: { $gte: start, $lt: end } },
    { _id: 0, ts: 1, meta: 1, type: 1, path: 1, vid: 1, ref: 1, utm: 1, country: 1, device: 1, browser: 1, os: 1, dur: 1, name: 1 },
  ).lean<StoredEvent[]>()
  return docs.map(({ meta, ...e }) => ({ ...e, site: meta?.site ?? 'corporate', locale: meta?.locale ?? 'id' }))
}

/** Recompute and store the rollups of the given days (replacing what was there). */
export async function rollupDays(days: string[]) {
  const results: { day: string; events: number; docs: number }[] = []
  for (const day of days) {
    const events = await loadDayEvents(day)
    const docs = rollupDay(day, events)
    const runAt = new Date()
    if (docs.length) {
      await AnalyticsRollupModel.bulkWrite(
        docs.map((doc) => ({
          replaceOne: {
            filter: { day: doc.day, site: doc.site, locale: doc.locale, dim: doc.dim, key: doc.key },
            replacement: { ...doc, updatedAt: runAt },
            upsert: true,
          },
        })),
        { ordered: false },
      )
    }
    // Keys that no longer occur (e.g. after retention removed raw events) are dropped.
    await AnalyticsRollupModel.deleteMany({ day, updatedAt: { $lt: runAt } })
    results.push({ day, events: events.length, docs: docs.length })
  }
  return results
}

/**
 * Worker job (every 5 minutes): today and yesterday, plus up to three earlier days of the last two
 * weeks that have raw events but no rollup yet (e.g. after downtime).
 */
export async function rollupAnalytics(now = new Date()) {
  await connectDb()
  const today = wibDay(now)
  const days = [addDays(today, -1), today]
  const recent = Array.from({ length: 12 }, (_, i) => addDays(today, -2 - i))
  const have = new Set(
    await AnalyticsRollupModel.distinct('day', { day: { $in: recent }, site: '*', locale: '*', dim: 'total' }),
  )
  for (const day of recent.filter((d) => !have.has(d))) {
    if (days.length >= 5) break
    const start = wibDayStart(day)
    if (await AnalyticsEventModel.exists({ ts: { $gte: start, $lt: wibDayStart(addDays(day, 1)) } })) days.unshift(day)
  }
  return rollupDays(days)
}
