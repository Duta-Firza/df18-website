import {
  addDays,
  breakdownDims,
  daysBetween,
  isDay,
  presetRange,
  presets,
  type BreakdownDim,
  type DayRange,
  type LocaleFilter,
  type Preset,
  type Scope,
  type SiteFilter,
} from '@df18/analytics'

/**
 * Visitor-analytics dashboard state, kept entirely in the URL (shareable, back/forward works):
 *   period=today|yesterday|7d|30d|90d|12m  or  from=YYYY-MM-DD&to=YYYY-MM-DD (WIB days, max. 366)
 *   site=corporate|csirt · locale=id|en · compare=0 (on by default)
 *   pages|sources|audience|events=<dim> (active tab per breakdown card) · view=<dim> ("Lihat semua")
 * Client-safe (no zod, no database): used by the page, the filter bar and the CSV export route.
 */

export const MAX_ANALYTICS_DAYS = 366
export const DEFAULT_PRESET: Preset = '7d'

/** Breakdown cards and their tabs; the first tab is the default. */
export const tabGroups = {
  pages: ['page', 'entry'],
  sources: ['referrer', 'utm_source', 'utm_medium', 'utm_campaign'],
  audience: ['country', 'device', 'browser', 'os'],
  events: ['event', 'outbound'],
} as const satisfies Record<string, readonly BreakdownDim[]>
export type TabGroup = keyof typeof tabGroups
export const tabGroupNames = Object.keys(tabGroups) as TabGroup[]

export type AnalyticsQuery = {
  range: DayRange
  /** null for a custom from–to range. */
  preset: Preset | null
  days: number
  scope: Scope
  compare: boolean
  tabs: Record<TabGroup, BreakdownDim>
  /** "Lihat semua" list of one dimension. */
  view: BreakdownDim | null
}

type Params = URLSearchParams | Record<string, string | string[] | undefined>

const all = (sp: Params, key: string): string[] => {
  const v = sp instanceof URLSearchParams ? sp.getAll(key) : sp[key]
  return (Array.isArray(v) ? v : v === undefined ? [] : [v]).map((s) => s.trim())
}
const one = (sp: Params, key: string) => all(sp, key)[0] || undefined

const isPreset = (v: unknown): v is Preset => presets.includes(v as Preset)
export const isBreakdownDim = (v: unknown): v is BreakdownDim => breakdownDims.includes(v as BreakdownDim)
const siteValues: SiteFilter[] = ['*', 'corporate', 'csirt']
const localeValues: LocaleFilter[] = ['*', 'id', 'en']

/** Number of days in an inclusive range. */
export const rangeDays = (range: DayRange) => daysBetween(range.from, range.to).length

/**
 * URL → dashboard state. `today` is the current WIB day (`wibDay(new Date())`). An invalid custom
 * range falls back to the default preset and returns a message.
 */
export function parseAnalyticsQuery(sp: Params, today: string): { query: AnalyticsQuery; error?: string } {
  const site = one(sp, 'site') as SiteFilter | undefined
  const locale = one(sp, 'locale') as LocaleFilter | undefined
  // A GET form sends `compare=0` (hidden) plus `compare=1` when the checkbox is ticked.
  const compareValues = all(sp, 'compare')
  const tabs = Object.fromEntries(
    tabGroupNames.map((g) => {
      const v = one(sp, g)
      return [g, (tabGroups[g] as readonly string[]).includes(v ?? '') ? v : tabGroups[g][0]]
    }),
  ) as Record<TabGroup, BreakdownDim>
  const view = one(sp, 'view')
  const base = {
    scope: { site: siteValues.includes(site!) ? site! : '*', locale: localeValues.includes(locale!) ? locale! : '*' },
    compare: !compareValues.length || compareValues.includes('1'),
    tabs,
    view: isBreakdownDim(view) ? view : null,
  }
  const preset = (p: Preset) => {
    const range = presetRange(p, today)
    return { ...base, range, preset: p, days: rangeDays(range) }
  }

  const from = one(sp, 'from')
  const to = one(sp, 'to')
  if (from || to) {
    const fallback = preset(DEFAULT_PRESET)
    if (!isDay(from) || !isDay(to) || addDays(from, 0) !== from || addDays(to, 0) !== to)
      return { query: fallback, error: 'Isi tanggal mulai dan selesai dengan benar.' }
    if (to < from) return { query: fallback, error: 'Tanggal selesai harus sama dengan atau setelah tanggal mulai.' }
    if (to > today) return { query: fallback, error: 'Tanggal selesai tidak boleh melewati hari ini.' }
    const range = { from, to }
    const days = rangeDays(range)
    if (days > MAX_ANALYTICS_DAYS) return { query: fallback, error: `Rentang maksimal ${MAX_ANALYTICS_DAYS} hari.` }
    return { query: { ...base, range, preset: null, days } }
  }
  const p = one(sp, 'period')
  return { query: preset(isPreset(p) ? p : DEFAULT_PRESET) }
}

export type QueryPatch = {
  preset?: Preset
  range?: DayRange
  site?: SiteFilter
  locale?: LocaleFilter
  compare?: boolean
  tabs?: Partial<Record<TabGroup, BreakdownDim>>
  view?: BreakdownDim | null
}

/** Dashboard state (+ changes) → query string without default values. */
export function analyticsSearch(q: AnalyticsQuery, patch: QueryPatch = {}): URLSearchParams {
  const params = new URLSearchParams()
  const range = patch.preset ? null : (patch.range ?? (q.preset ? null : q.range))
  const preset = patch.preset ?? (range ? null : q.preset)
  if (range) {
    params.set('from', range.from)
    params.set('to', range.to)
  } else if (preset && preset !== DEFAULT_PRESET) params.set('period', preset)
  const site = patch.site ?? q.scope.site
  const locale = patch.locale ?? q.scope.locale
  if (site !== '*') params.set('site', site)
  if (locale !== '*') params.set('locale', locale)
  if (!(patch.compare ?? q.compare)) params.set('compare', '0')
  for (const g of tabGroupNames) {
    const dim = patch.tabs?.[g] ?? q.tabs[g]
    if (dim !== tabGroups[g][0]) params.set(g, dim)
  }
  const view = patch.view === undefined ? q.view : patch.view
  if (view) params.set('view', view)
  return params
}

export function analyticsHref(q: AnalyticsQuery, patch: QueryPatch = {}) {
  const qs = analyticsSearch(q, patch).toString()
  return qs ? `/analytics?${qs}` : '/analytics'
}

/** CSV export of daily totals or of one breakdown, for the same period and scope. */
export function analyticsExportHref(q: AnalyticsQuery, kind: 'daily' | BreakdownDim) {
  const params = new URLSearchParams({ kind, from: q.range.from, to: q.range.to })
  if (q.scope.site !== '*') params.set('site', q.scope.site)
  if (q.scope.locale !== '*') params.set('locale', q.scope.locale)
  return `/api/analytics/export?${params}`
}
