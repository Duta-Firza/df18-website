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
