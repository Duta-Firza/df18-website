/**
 * Client-safe analytics exports: types, labels and period helpers for the admin dashboard.
 * Server code imports `@df18/analytics/queries`, `/ingest`, `/rollup`, `/settings`.
 */
import { addDays } from './time'

export { addDays, daysBetween, isDay, wibDay, wibDayStart } from './time'

export type SiteFilter = '*' | 'corporate' | 'csirt'
export type LocaleFilter = '*' | 'id' | 'en'
export type Scope = { site: SiteFilter; locale: LocaleFilter }
/** Inclusive WIB days ("YYYY-MM-DD"). */
export type DayRange = { from: string; to: string }

export type Summary = {
  visitors: number
  visits: number
  pageviews: number
  events: number
  /** 0–1, null without visits. */
  bounceRate: number | null
  avgVisitMs: number | null
  viewsPerVisit: number | null
}

export type TrendPoint = { key: string; visitors: number; visits: number; pageviews: number }

export type Overview = {
  range: DayRange
  previousRange: DayRange | null
  summary: Summary
  previous: Summary | null
  trend: { granularity: 'hour' | 'day'; points: TrendPoint[] }
  previousTrend: { granularity: 'hour' | 'day'; points: TrendPoint[] } | null
}

export const breakdownDims = [
  'page',
  'entry',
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
export type BreakdownDim = (typeof breakdownDims)[number]

export type BreakdownRow = {
  key: string
  /** Sum of daily unique visitors. */
  visitors: number
  visits: number
  pageviews: number
  entries: number
  bounces: number
  events: number
  duration: number
  bounceRate: number | null
  /** Time on page for pages, visit duration otherwise. */
  avgDurationMs: number | null
}

export type Realtime = {
  at: string
  visitors: number
  pageviews: number
  /** Pageviews per minute, oldest first (30 values). */
  perMinute: number[]
  pages: { path: string; pageviews: number; visitors: number }[]
  referrers: { ref: string; visitors: number }[]
}

export const dimLabels: Record<BreakdownDim, string> = {
  page: 'Halaman',
  entry: 'Halaman masuk',
  referrer: 'Sumber',
  utm_source: 'UTM source',
  utm_medium: 'UTM medium',
  utm_campaign: 'UTM campaign',
  country: 'Negara',
  device: 'Perangkat',
  browser: 'Browser',
  os: 'Sistem operasi',
  event: 'Event',
  outbound: 'Tautan keluar',
}

export const deviceLabels: Record<string, string> = { desktop: 'Desktop', mobile: 'Ponsel', tablet: 'Tablet', '??': 'Tidak diketahui' }
export const siteLabels: Record<SiteFilter, string> = { '*': 'Semua situs', corporate: 'df18.co.id', csirt: 'csirt.df18.co.id' }
export const localeLabels: Record<LocaleFilter, string> = { '*': 'Semua bahasa', id: 'Indonesia', en: 'English' }
export const DIRECT_KEY = '(direct)'
export const UNKNOWN_KEY = '??'

export const presets = ['today', 'yesterday', '7d', '30d', '90d', '12m'] as const
export type Preset = (typeof presets)[number]
export const presetLabels: Record<Preset, string> = {
  today: 'Hari ini',
  yesterday: 'Kemarin',
  '7d': '7 hari',
  '30d': '30 hari',
  '90d': '90 hari',
  '12m': '12 bulan',
}

/** Range of a preset relative to `today` (WIB day). Multi-day presets include today. */
export function presetRange(preset: Preset, today: string): DayRange {
  switch (preset) {
    case 'today':
      return { from: today, to: today }
    case 'yesterday':
      return { from: addDays(today, -1), to: addDays(today, -1) }
    case '7d':
      return { from: addDays(today, -6), to: today }
    case '30d':
      return { from: addDays(today, -29), to: today }
    case '90d':
      return { from: addDays(today, -89), to: today }
    case '12m':
      return { from: addDays(today, -364), to: today }
  }
}

/** Relative change, e.g. +0.25 for +25 %; null when there is nothing to compare with. */
export const change = (current: number | null, previous: number | null) =>
  current === null || previous === null || previous === 0 ? null : (current - previous) / previous
