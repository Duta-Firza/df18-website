/**
 * Report periods in WIB calendar days: a preset (last 7 / 30 / 90 days including today) or a custom
 * from–to range (inclusive, max. 366 days). Shared by the reports page and the CSV export route.
 */

export const MAX_REPORT_DAYS = 366
export const periodPresets = [7, 30, 90] as const
const DEFAULT_PRESET = 30

const DAY = 86_400_000
const WIB = 7 * 3_600_000

export type ReportPeriod = {
  /** [from, to) instants for the queries. */
  from: Date
  to: Date
  /** Inclusive WIB dates (YYYY-MM-DD). */
  fromDate: string
  toDate: string
  days: number
  preset: (typeof periodPresets)[number] | null
}

/** WIB calendar date of an instant. */
export const wibDate = (d: Date) => new Date(d.getTime() + WIB).toISOString().slice(0, 10)

/** UTC instant where a WIB date starts (null for anything that is not a real YYYY-MM-DD date). */
function wibStart(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const ms = Date.parse(`${date}T00:00:00Z`)
  if (Number.isNaN(ms) || new Date(ms).toISOString().slice(0, 10) !== date) return null
  return new Date(ms - WIB)
}

function range(fromDate: string, toDate: string, preset: ReportPeriod['preset']): ReportPeriod {
  const from = wibStart(fromDate)!
  const to = new Date(wibStart(toDate)!.getTime() + DAY)
  return { from, to, fromDate, toDate, days: Math.round((to.getTime() - from.getTime()) / DAY), preset }
}

export function presetPeriod(days: (typeof periodPresets)[number], now = new Date()): ReportPeriod {
  const toDate = wibDate(now)
  const fromDate = new Date(Date.parse(`${toDate}T00:00:00Z`) - (days - 1) * DAY).toISOString().slice(0, 10)
  return range(fromDate, toDate, days)
}

type Params = URLSearchParams | Record<string, string | string[] | undefined>

const param = (sp: Params, key: string) => {
  const v = sp instanceof URLSearchParams ? sp.get(key) : sp[key]
  return (Array.isArray(v) ? v[0] : v)?.trim() || undefined
}

/** Period from `?period=7|30|90` or `?from=YYYY-MM-DD&to=YYYY-MM-DD`; invalid input → default + message. */
export function parseReportPeriod(sp: Params, now = new Date()): { period: ReportPeriod; error?: string } {
  const fromDate = param(sp, 'from')
  const toDate = param(sp, 'to')
  if (fromDate || toDate) {
    const a = fromDate ? wibStart(fromDate) : null
    const b = toDate ? wibStart(toDate) : null
    const fallback = presetPeriod(DEFAULT_PRESET, now)
    if (!a || !b) return { period: fallback, error: 'Isi tanggal mulai dan selesai dengan benar.' }
    if (b < a) return { period: fallback, error: 'Tanggal selesai harus sama dengan atau setelah tanggal mulai.' }
    const period = range(fromDate!, toDate!, null)
    if (period.days > MAX_REPORT_DAYS) return { period: fallback, error: `Rentang maksimal ${MAX_REPORT_DAYS} hari.` }
    return { period }
  }
  const preset = Number(param(sp, 'period')) as (typeof periodPresets)[number]
  return { period: presetPeriod(periodPresets.includes(preset) ? preset : DEFAULT_PRESET, now) }
}
