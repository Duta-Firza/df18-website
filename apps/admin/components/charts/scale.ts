/**
 * Geometry and label helpers shared by the server-rendered SVG charts (ticket reports, visitor
 * analytics). No chart library and no inline styles: geometry goes into SVG attributes, colours come
 * from Tailwind classes.
 */

const dayLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const longLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const weekdayLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const compact = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 })

/** "16 Okt" for a calendar date string (YYYY-MM-DD). */
export const shortDate = (date: string) => dayLabel.format(new Date(`${date}T00:00:00Z`))
/** "16 Okt 2026". */
export const longDate = (date: string) => longLabel.format(new Date(`${date}T00:00:00Z`))
/** "Jum, 16 Okt 2026". */
export const weekdayDate = (date: string) => weekdayLabel.format(new Date(`${date}T00:00:00Z`))
/** Axis numbers: 950, 1,2 rb, 3,4 jt. */
export const compactNumber = (n: number) => compact.format(n)

/** Clean axis step (1, 2, 5, 10, 20, 50 …) for about four gridlines. */
export function niceStep(max: number) {
  const raw = Math.max(1, max / 4)
  const pow = 10 ** Math.floor(Math.log10(raw))
  return ([1, 2, 5, 10] as const).map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
}

/** Gridline values from 0 to the first clean step at or above `max`. */
export function niceTicks(max: number) {
  const step = niceStep(Math.max(1, max))
  const top = Math.max(step, Math.ceil(max / step) * step)
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) }
}

/** Column with a rounded top (radius `r`, default 4 px), square at the baseline. */
export function columnPath(x: number, w: number, base: number, h: number, r = 4) {
  const rr = Math.min(r, w / 2, h)
  const y = base - h
  return `M${x},${base}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${base}Z`
}

/** Which of `n` evenly spaced x-axis labels to print so that about `max` fit without colliding. */
export function labelIndexes(n: number, max = 8): Set<number> {
  const every = Math.max(1, Math.ceil(n / max))
  const out = new Set<number>()
  for (let i = 0; i < n; i += every) out.add(i)
  // The last point gets a label too when it is far enough from the previous one.
  if (n > 1 && (n - 1) % every >= every * 0.75) out.add(n - 1)
  return out
}
