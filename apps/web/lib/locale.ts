import type { Locale } from '@df18/content'
import { locale as rootLocale } from 'next/root-params'
import { isLocale } from '@/i18n/request'

/** Current locale from the `[locale]` root segment (Server Components only). */
export async function getLocale(): Promise<Locale> {
  const value = await rootLocale()
  return isLocale(value) ? value : 'id'
}
