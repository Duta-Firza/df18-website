const dateTime = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const date = new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeZone: 'Asia/Jakarta' })

export const formatDateTime = (iso: string | Date | null | undefined) => (iso ? dateTime.format(new Date(iso)) : '—')
export const formatDate = (iso: string | Date | null | undefined) => (iso ? date.format(new Date(iso)) : '—')

/** Localized value → Indonesian text (admin is Indonesian-first). */
export const idText = (v: unknown): string => {
  if (v && typeof v === 'object' && 'id' in v) return String((v as { id: unknown }).id ?? '')
  return v == null ? '' : String(v)
}

const relative = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' })
const steps: [Intl.RelativeTimeFormatUnit, number][] = [
  ['second', 60],
  ['minute', 60],
  ['hour', 24],
  ['day', 7],
  ['week', 4.35],
  ['month', 12],
  ['year', Number.POSITIVE_INFINITY],
]

/** "5 menit yang lalu", "kemarin" … (render on the server; pair with the exact time in a tooltip). */
export function formatRelative(iso: string | Date | null | undefined, now = Date.now()) {
  if (!iso) return '—'
  let value = (new Date(iso).getTime() - now) / 1000
  if (Math.abs(value) < 45) return 'baru saja'
  for (const [unit, size] of steps) {
    if (Math.abs(value) < size) return relative.format(Math.round(value), unit)
    value /= size
  }
  return formatDate(iso)
}
