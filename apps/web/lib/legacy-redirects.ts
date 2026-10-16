import type { Site } from '@df18/content/blocks'

export type RedirectTarget = { status: 301; location: string } | { status: 410 }

type Bases = { webUrl: string; csirtUrl: string | null; adminUrl: string | null }

const cyber = '/solutions/cyber-security'

/** Old WordPress/HESK URLs of df18.co.id → new canonical paths (same host). */
const corporate: Record<string, string> = {
  '/about-us': '/about',
  '/cyber-news-room': '/threat-intel',
  '/managed-detection-and-response-mdr': `${cyber}/managed-detection-response`,
  '/security-operations-center-soc': `${cyber}/security-operations-center`,
  '/vulnerability-assessment': `${cyber}/vulnerability-assessment`,
  '/penetration-testing': `${cyber}/penetration-testing`,
  '/feed': '/feed.xml',
  '/comments/feed': '/feed.xml',
}

/** Old csirt.df18.co.id URLs → new CSIRT paths (relative to the CSIRT root). */
const csirt: Record<string, string> = {
  '/rfc_2350': '/rfc2350',
  '/rfc-2350': '/rfc2350',
  '/incident-disturbance-reporting': '/report-incident',
  '/cyber-news': '/threat-feed',
}

const gone = /^\/(wp-login\.php|xmlrpc\.php|wp-admin(\/.*)?|wp-json(\/.*)?|wp-includes(\/.*)?)$/

/**
 * Resolve a legacy URL to a single 301 (or 410 for WordPress endpoints).
 * `path` is the raw request pathname; trailing slashes are ignored for matching.
 * Returns null when the URL isn't a legacy one.
 */
export function resolveLegacyRedirect(
  site: Site,
  path: string,
  _search: URLSearchParams,
  bases: Bases,
): RedirectTarget | null {
  const p = path.length > 1 ? path.replace(/\/+$/, '') : path
  if (gone.test(p)) return { status: 410 }

  const csirtBase = bases.csirtUrl ?? `${bases.webUrl}/csirt`
  // On the main host without a separate CSIRT host, CSIRT pages sit under /csirt.
  const csirtPrefix = site === 'csirt' ? '' : '/csirt'

  if (site === 'csirt') {
    if (csirt[p]) return { status: 301, location: csirt[p] }
    // The CSIRT privacy policy was English; it is now the company-wide policy on the main host.
    if (p === '/privacy-policy')
      return { status: 301, location: `${bases.webUrl}/en/privacy-policy` }
    if (p === '/feed' || p === '/comments/feed')
      return { status: 301, location: `${bases.webUrl}/feed.xml` }
    if (p === '/tims' || p.startsWith('/tims/'))
      return { status: 301, location: `${bases.webUrl}/support` }
    // The support portal lives on the main host only (both locales, every subpage).
    if (/^(\/en)?\/support(\/.*)?$/.test(p)) return { status: 301, location: `${bases.webUrl}${p}` }
    return null
  }

  if (corporate[p]) return { status: 301, location: corporate[p] }
  if (p === '/tims' || p.startsWith('/tims/')) {
    if (p.startsWith('/tims/admin'))
      return { status: 301, location: bases.adminUrl ? `${bases.adminUrl}/` : '/support' }
    return { status: 301, location: '/support' }
  }
  // Old CSIRT paths requested on the main host (e.g. /csirt/rfc_2350).
  if (p.startsWith('/csirt/')) {
    const rest = p.slice('/csirt'.length)
    if (csirt[rest])
      return { status: 301, location: `${bases.csirtUrl ? csirtBase : csirtPrefix}${csirt[rest]}` }
  }
  return null
}
