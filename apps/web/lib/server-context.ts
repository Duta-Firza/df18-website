import 'server-only'
import type { Locale } from '@df18/content'
import { headers } from 'next/headers'
import { CSIRT_URL, WEB_URL } from './env'
import { getLocale } from './locale'
import { href } from './links'
import { SITE_HEADER, type SiteContext } from './site-context'

/** Site context for the current request (set by the proxy from the Host header). */
export async function getSiteContext(): Promise<SiteContext> {
  const site = (await headers()).get(SITE_HEADER) === 'csirt' ? 'csirt' : 'corporate'
  return { site, webUrl: WEB_URL, csirtUrl: CSIRT_URL }
}

/** Locale + site-aware link builder for Server Components. */
export async function getLinker(): Promise<{
  locale: Locale
  ctx: SiteContext
  link: (path: string) => string
}> {
  const [locale, ctx] = await Promise.all([getLocale(), getSiteContext()])
  return { locale, ctx, link: (path: string) => href(locale, path, ctx) }
}
