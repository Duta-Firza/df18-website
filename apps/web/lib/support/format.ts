import type { Locale } from '@df18/content'

/** Ticket times are shown in Jakarta time (WIB), like everything else DF18 publishes. */
const formatters = new Map<string, Intl.DateTimeFormat>()

function formatter(locale: Locale, withTime: boolean) {
  const key = `${locale}:${withTime}`
  let f = formatters.get(key)
  if (!f) {
    f = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', {
      dateStyle: 'medium',
      ...(withTime ? { timeStyle: 'short' } : {}),
      timeZone: 'Asia/Jakarta',
    })
    formatters.set(key, f)
  }
  return f
}

export const formatDateTime = (iso: string, locale: Locale) =>
  `${formatter(locale, true).format(new Date(iso))} WIB`

export const formatDate = (iso: string, locale: Locale) =>
  formatter(locale, false).format(new Date(iso))

const wallFormatters = new Map<Locale, Intl.DateTimeFormat>()

/**
 * A wall-clock time exactly as the reporter entered it ("YYYY-MM-DDTHH:mm") with its zone label,
 * e.g. "16 Okt 2026, 08.30 WITA" — no conversion, so it reads like the report.
 */
export function formatWallTime(local: string, zone: string, locale: Locale) {
  const date = new Date(`${local}:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local) || Number.isNaN(date.getTime()))
    return `${local.replace('T', ' ')} ${zone}`
  let f = wallFormatters.get(locale)
  if (!f) {
    f = new Intl.DateTimeFormat(locale === 'id' ? 'id-ID' : 'en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'UTC',
    })
    wallFormatters.set(locale, f)
  }
  return `${f.format(date)} ${zone}`
}
