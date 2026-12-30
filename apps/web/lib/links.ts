import type { Locale } from '@df18/content'
import type { SiteContext } from './site-context'

/**
 * Public URL for a canonical internal path.
 * Canonical paths: corporate pages as `/about`, CSIRT pages as `/csirt/rfc2350`.
 * - Indonesian is unprefixed, English lives under `/en`.
 * - With a separate CSIRT host, `/csirt/*` pages live at the root of that host.
 * - Links to the other host are absolute; same-host links stay relative.
 */
export function href(locale: Locale, path: string, ctx?: SiteContext): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path) || path.startsWith('#')) return path
  const [pathname = '/', hash = ''] = path.split('#')
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`
  const isCsirt = clean === '/csirt' || clean.startsWith('/csirt/')
  const separateCsirt = Boolean(ctx?.csirtUrl)
  const target = isCsirt && separateCsirt ? 'csirt' : 'corporate'
  const sitePath = isCsirt && separateCsirt ? clean.slice('/csirt'.length) || '/' : clean
  // Files (/pgp-key.asc, /feed.xml) and non-page routes (/media/…, /api/…) have no /en variant.
  const localeNeutral = /\.[a-z0-9]{2,5}$/i.test(sitePath) || /^\/(media|api)\//.test(sitePath)
  const localized =
    locale === 'en' && !localeNeutral ? (sitePath === '/' ? '/en' : `/en${sitePath}`) : sitePath
  const withHash = hash ? `${localized}#${hash}` : localized
  if (!ctx || target === ctx.site) return withHash
  return `${target === 'csirt' ? ctx.csirtUrl : ctx.webUrl}${withHash}`
}

/** Absolute URL for a canonical path (canonical tags, sitemaps, JSON-LD). */
export function absoluteUrl(locale: Locale, path: string, ctx: SiteContext): string {
  const url = href(locale, path, ctx)
  if (/^https?:/.test(url)) return url
  // Relative results always belong to the current site.
  return `${ctx.site === 'csirt' && ctx.csirtUrl ? ctx.csirtUrl : ctx.webUrl}${url}`
}

/** Strip a locale prefix (public `/en` or internal `/id`) from a pathname. */
export function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(id|en)(?=\/|$)/, '')
  return stripped || '/'
}

/**
 * Canonical path for the page currently shown, from the browser pathname: adds the `/csirt`
 * prefix back on the CSIRT host.
 */
export function canonicalPath(pathname: string, ctx: SiteContext): string {
  const path = stripLocale(pathname)
  if (ctx.site === 'csirt' && !path.startsWith('/csirt'))
    return path === '/' ? '/csirt' : `/csirt${path}`
  return path
}

export const routes = {
  home: '/',
  solutions: '/solutions',
  pillar: (pillar: string) => `/solutions/${pillar}`,
  service: (pillar: string, slug: string) => `/solutions/${pillar}/${slug}`,
  about: '/about',
  csirt: '/csirt',
  rfc2350: '/csirt/rfc2350',
  reportIncident: '/csirt/report-incident',
  threatFeed: '/csirt/threat-feed',
  insights: '/newsroom',
  post: (slug: string) => `/newsroom/${slug}`,
  threatIntel: '/threat-intel',
  trust: '/trust',
  contact: '/contact',
  support: '/support',
  supportNew: '/support/new',
  supportTrack: '/support/track',
  supportTicket: (trackingId: string) => `/support/tickets/${trackingId}`,
  supportLogin: '/support/login',
  supportRegister: '/support/register',
  supportForgot: '/support/forgot-password',
  supportReset: '/support/reset-password',
  supportAccount: '/support/account',
  privacy: '/privacy-policy',
  terms: '/terms',
} as const
