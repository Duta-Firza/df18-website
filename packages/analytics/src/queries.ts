import { connectDb } from '@df18/db'
import { AnalyticsEventModel, AnalyticsRollupModel } from '@df18/db/models'
import type { PipelineStage } from 'mongoose'
import type { BreakdownDim, BreakdownRow, DayRange, Overview, Realtime, Scope, Summary, TrendPoint } from './index'
import { DIRECT } from './rollup'
import { addDays, daysBetween, wibDayStart } from './time'

/** Dashboard reads: daily rollups for ranges, raw events for the last 30 minutes. */

type Sums = { visitors: number; visits: number; pageviews: number; entries: number; bounces: number; duration: number; events: number }
const zero: Sums = { visitors: 0, visits: 0, pageviews: 0, entries: 0, bounces: 0, duration: 0, events: 0 }
const sumFields = Object.fromEntries(Object.keys(zero).map((k) => [k, { $sum: `$${k}` }]))

const scopeMatch = (scope: Scope, range: DayRange) => ({
  site: scope.site,
  locale: scope.locale,
  day: { $gte: range.from, $lte: range.to },
})

function toSummary(s: Sums): Summary {
  return {
    visitors: s.visitors,
    visits: s.visits,
    pageviews: s.pageviews,
    events: s.events,
    bounceRate: s.visits ? s.bounces / s.visits : null,
    avgVisitMs: s.visits ? Math.round(s.duration / s.visits) : null,
    viewsPerVisit: s.visits ? s.pageviews / s.visits : null,
  }
}

/** The range of the same length right before `range`. */
export function previousRange(range: DayRange): DayRange {
  const days = daysBetween(range.from, range.to).length
  return { from: addDays(range.from, -days), to: addDays(range.from, -1) }
}

export async function summary(range: DayRange, scope: Scope): Promise<Summary> {
  await connectDb()
  const [row] = await AnalyticsRollupModel.aggregate<Sums>([
    { $match: { ...scopeMatch(scope, range), dim: 'total' } },
    { $group: { _id: null, ...sumFields } },
  ])
  return toSummary(row ?? zero)
}

/** Hourly points for a single day, daily points otherwise (gaps filled with zeros). */
export async function trend(range: DayRange, scope: Scope): Promise<{ granularity: 'hour' | 'day'; points: TrendPoint[] }> {
  await connectDb()
  const hourly = range.from === range.to
  const rows = await AnalyticsRollupModel.find(
    { ...scopeMatch(scope, range), dim: hourly ? 'hour' : 'total' },
    { _id: 0, day: 1, key: 1, visitors: 1, visits: 1, pageviews: 1 },
  ).lean<{ day: string; key: string; visitors: number; visits: number; pageviews: number }[]>()
  const byKey = new Map(rows.map((r) => [hourly ? r.key : r.day, r]))
  const keys = hourly ? Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0')) : daysBetween(range.from, range.to)
  return {
    granularity: hourly ? 'hour' : 'day',
    points: keys.map((key) => {
      const r = byKey.get(key)
      return { key, visitors: r?.visitors ?? 0, visits: r?.visits ?? 0, pageviews: r?.pageviews ?? 0 }
    }),
  }
}

export async function overview(range: DayRange, scope: Scope, { compare = true } = {}): Promise<Overview> {
  const prev = previousRange(range)
  const [current, previous, series, previousSeries] = await Promise.all([
    summary(range, scope),
    compare ? summary(prev, scope) : null,
    trend(range, scope),
    compare ? trend(prev, scope) : null,
  ])
  return { range, previousRange: compare ? prev : null, summary: current, previous, trend: series, previousTrend: previousSeries }
}

const sortField: Record<BreakdownDim, keyof Sums> = {
  page: 'pageviews',
  entry: 'entries',
  referrer: 'visits',
  utm_source: 'visits',
  utm_medium: 'visits',
  utm_campaign: 'visits',
  country: 'visits',
  device: 'visits',
  browser: 'visits',
  os: 'visits',
  event: 'events',
  outbound: 'events',
}

/** Top keys of a dimension in the range. `entry` = pages by visits starting there. */
export async function breakdown(
  dim: BreakdownDim,
  range: DayRange,
  scope: Scope,
  { limit = 10 }: { limit?: number } = {},
): Promise<{ rows: BreakdownRow[]; total: number }> {
  await connectDb()
  const field = sortField[dim]
  const pipeline: PipelineStage[] = [
    { $match: { ...scopeMatch(scope, range), dim: dim === 'entry' ? 'page' : dim } },
    { $group: { _id: '$key', ...sumFields } },
  ]
  if (dim === 'entry') pipeline.push({ $match: { entries: { $gt: 0 } } })
  pipeline.push({
    $facet: {
      rows: [{ $sort: { [field]: -1, _id: 1 } }, { $limit: Math.min(Math.max(limit, 1), 500) }],
      count: [{ $count: 'n' }],
    },
  })
  const [result] = await AnalyticsRollupModel.aggregate<{ rows: (Sums & { _id: string })[]; count: { n: number }[] }>(pipeline)
  return {
    total: result?.count[0]?.n ?? 0,
    rows: (result?.rows ?? []).map((r) => ({
      key: r._id,
      visitors: r.visitors,
      visits: r.visits,
      pageviews: r.pageviews,
      entries: r.entries,
      bounces: r.bounces,
      events: r.events,
      duration: r.duration,
      bounceRate: dim === 'entry' ? (r.entries ? r.bounces / r.entries : null) : r.visits ? r.bounces / r.visits : null,
      avgDurationMs:
        dim === 'page' ? (r.pageviews ? Math.round(r.duration / r.pageviews) : null) : r.visits ? Math.round(r.duration / r.visits) : null,
    })),
  }
}

/** Last 30 minutes from raw events: active visitors, pageviews per minute, current pages and sources. */
export async function realtime(scope: Scope, now = new Date()): Promise<Realtime> {
  await connectDb()
  const since = new Date(now.getTime() - 30 * 60 * 1000)
  const match: Record<string, unknown> = { ts: { $gte: since, $lte: now } }
  if (scope.site !== '*') match['meta.site'] = scope.site
  if (scope.locale !== '*') match['meta.locale'] = scope.locale
  const events = await AnalyticsEventModel.find(match, { _id: 0, ts: 1, type: 1, path: 1, vid: 1, ref: 1 })
    .limit(50_000)
    .lean<{ ts: Date; type: string; path: string; vid: string; ref?: string }[]>()
  const perMinute = Array.from({ length: 30 }, () => 0)
  const pages = new Map<string, { pageviews: number; visitors: Set<string> }>()
  const refs = new Map<string, Set<string>>()
  const visitors = new Set<string>()
  for (const e of events) {
    visitors.add(e.vid)
    if (e.type !== 'p') continue
    const minute = Math.min(29, Math.floor((now.getTime() - e.ts.getTime()) / 60_000))
    perMinute[29 - minute]!++
    const page = pages.get(e.path) ?? { pageviews: 0, visitors: new Set<string>() }
    page.pageviews++
    page.visitors.add(e.vid)
    pages.set(e.path, page)
    const ref = e.ref || DIRECT
    refs.set(ref, (refs.get(ref) ?? new Set()).add(e.vid))
  }
  return {
    at: now.toISOString(),
    visitors: visitors.size,
    pageviews: perMinute.reduce((n, v) => n + v, 0),
    perMinute,
    pages: [...pages]
      .map(([path, p]) => ({ path, pageviews: p.pageviews, visitors: p.visitors.size }))
      .sort((a, b) => b.visitors - a.visitors || b.pageviews - a.pageviews)
      .slice(0, 10),
    referrers: [...refs]
      .map(([ref, v]) => ({ ref, visitors: v.size }))
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 5),
  }
}

/** Total visitors today and over the last 7 days (dashboard home card). */
export async function quickStats(today: string, scope: Scope = { site: '*', locale: '*' }) {
  const [day, week] = await Promise.all([
    summary({ from: today, to: today }, scope),
    summary({ from: addDays(today, -6), to: today }, scope),
  ])
  return { today: day, week }
}

// ---------------------------------------------------------------------------------------------
// CSV

/** CSV cell: quoted, and neutralized when it would start a spreadsheet formula. */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n;]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s
}

export const toCsv = (rows: unknown[][]) => `\uFEFF${rows.map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n`

const pct = (v: number | null) => (v === null ? '' : (v * 100).toFixed(1))
const secs = (v: number | null) => (v === null ? '' : Math.round(v / 1000))

export type ExportKind = 'daily' | BreakdownDim

/** CSV of daily totals or of a breakdown (all keys) for the range. */
export async function exportCsv(kind: ExportKind, range: DayRange, scope: Scope): Promise<{ csv: string; rows: number }> {
  if (kind === 'daily') {
    await connectDb()
    const docs = await AnalyticsRollupModel.find({ ...scopeMatch(scope, range), dim: 'total' }).lean<(Sums & { day: string })[]>()
    const byDay = new Map(docs.map((d) => [d.day, d]))
    const rows = daysBetween(range.from, range.to).map((day) => {
      const s = toSummary(byDay.get(day) ?? zero)
      return [day, s.visitors, s.visits, s.pageviews, pct(s.bounceRate), secs(s.avgVisitMs), s.events]
    })
    return {
      csv: toCsv([['Tanggal (WIB)', 'Pengunjung', 'Kunjungan', 'Tampilan halaman', 'Bounce rate (%)', 'Durasi kunjungan rata-rata (detik)', 'Event'], ...rows]),
      rows: rows.length,
    }
  }
  const { rows } = await breakdown(kind, range, scope, { limit: 500 })
  const data = rows.map((r) => [r.key, r.visitors, r.visits, r.pageviews, r.entries, pct(r.bounceRate), secs(r.avgDurationMs), r.events])
  return {
    csv: toCsv([['Kunci', 'Pengunjung (jumlah harian)', 'Kunjungan', 'Tampilan halaman', 'Kunjungan masuk', 'Bounce rate (%)', 'Durasi rata-rata (detik)', 'Event'], ...data]),
    rows: data.length,
  }
}

/** Raw events in a WIB day range (used by tests to prove rollups match raw data). */
export async function rawCounts(range: DayRange, scope: Scope) {
  await connectDb()
  const match: Record<string, unknown> = { ts: { $gte: wibDayStart(range.from), $lt: wibDayStart(addDays(range.to, 1)) } }
  if (scope.site !== '*') match['meta.site'] = scope.site
  if (scope.locale !== '*') match['meta.locale'] = scope.locale
  const [pageviews, events] = await Promise.all([
    AnalyticsEventModel.countDocuments({ ...match, type: 'p' }),
    AnalyticsEventModel.countDocuments({ ...match, type: 'v' }),
  ])
  return { pageviews, events }
}
