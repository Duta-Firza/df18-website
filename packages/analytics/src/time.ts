/** Analytics days are WIB (UTC+7, no daylight saving) calendar days. */
const WIB = 7 * 60 * 60 * 1000
const DAY = 24 * 60 * 60 * 1000

export const wibDay = (d: Date) => new Date(d.getTime() + WIB).toISOString().slice(0, 10)
export const wibHour = (d: Date) => new Date(d.getTime() + WIB).toISOString().slice(11, 13)
/** 00:00 WIB of a "YYYY-MM-DD" day, as an instant. */
export const wibDayStart = (day: string) => new Date(new Date(`${day}T00:00:00Z`).getTime() - WIB)
export const addDays = (day: string, n: number) => wibDay(new Date(wibDayStart(day).getTime() + n * DAY))
export const isDay = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime())

/** Inclusive list of days from `from` to `to`. */
export function daysBetween(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = from; d <= to && out.length < 1000; d = addDays(d, 1)) out.push(d)
  return out
}
