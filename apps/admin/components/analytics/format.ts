import { DIRECT_KEY, UNKNOWN_KEY, deviceLabels, type BreakdownDim, type DayRange } from '@df18/analytics'
import { longDate } from '@/components/charts/scale'

/** Number and label formatting for the visitor-analytics pages (Indonesian). */

const int = new Intl.NumberFormat('id-ID')
const dec = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })
const pct = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 })

export const fmtInt = (n: number) => int.format(n)
export const fmtDecimal = (n: number | null) => (n === null ? '—' : dec.format(n))
/** 0.452 → "45,2 %". */
export const fmtRate = (r: number | null) => (r === null ? '—' : `${pct.format(r * 100)} %`)

/** Milliseconds → "45 dtk", "2 mnt 5 dtk", "1 j 4 mnt". */
export function fmtDuration(ms: number | null) {
  if (ms === null) return '—'
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s} dtk`
  const m = Math.floor(s / 60)
  if (m < 60) return s % 60 ? `${m} mnt ${s % 60} dtk` : `${m} mnt`
  return m % 60 ? `${Math.floor(m / 60)} j ${m % 60} mnt` : `${Math.floor(m / 60)} j`
}

/** "16 Okt 2026" or "10 Okt 2026 – 16 Okt 2026". */
export const fmtRange = (r: DayRange) => (r.from === r.to ? longDate(r.from) : `${longDate(r.from)} – ${longDate(r.to)}`)

const regions = new Intl.DisplayNames(['id'], { type: 'region', fallback: 'code' })

/** Country code → Indonesian name ("??" = unknown). */
export function countryName(code: string) {
  if (!code || code === UNKNOWN_KEY) return 'Tidak diketahui'
  try {
    return regions.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

/** Display text of a breakdown key. */
export function keyLabel(dim: BreakdownDim, key: string): string {
  if (dim === 'referrer' && key === DIRECT_KEY) return 'Langsung / tanpa perujuk'
  if (dim === 'country') return countryName(key)
  if (dim === 'device') return deviceLabels[key] ?? key
  if (key === UNKNOWN_KEY) return 'Tidak diketahui'
  return key || '(kosong)'
}

/** Muted secondary text after the label (country code, …). */
export function keyHint(dim: BreakdownDim, key: string): string | null {
  if (dim === 'country' && key && key !== UNKNOWN_KEY) return key.toUpperCase()
  return null
}
