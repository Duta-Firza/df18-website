import type { Locale, Localized } from './types'

/** Resolve a localized value, falling back to Indonesian when the requested locale is missing. */
export function t<T>(value: Localized<T>, locale: Locale): T {
  return (locale === 'en' ? value.en : undefined) ?? value.id
}
