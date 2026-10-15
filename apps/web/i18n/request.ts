import { defaultLocale, locales, type Locale } from '@df18/content'
import { getRequestConfig } from 'next-intl/server'
import { locale as rootLocale } from 'next/root-params'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

export default getRequestConfig(async ({ locale: explicit }) => {
  const candidate = explicit ?? (await rootLocale())
  const locale = isLocale(candidate) ? candidate : defaultLocale
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: 'Asia/Jakarta',
  }
})
