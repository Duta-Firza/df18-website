import type { Locale } from '@df18/content'

/** Public URL for an internal path: Indonesian is unprefixed, English lives under /en. */
export function href(locale: Locale, path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  if (locale === 'id') return clean
  return clean === '/' ? '/en' : `/en${clean}`
}

/** Strip a locale prefix (public `/en` or internal `/id`) from a pathname. */
export function stripLocale(pathname: string): string {
  const stripped = pathname.replace(/^\/(id|en)(?=\/|$)/, '')
  return stripped || '/'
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
  insights: '/newsroom',
  threatIntel: '/threat-intel',
  trust: '/trust',
  contact: '/contact',
  support: '/support',
  privacy: '/privacy-policy',
  terms: '/terms',
} as const
