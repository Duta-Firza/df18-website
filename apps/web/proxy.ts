import { NextResponse, type NextRequest } from 'next/server'
import { ADMIN_URL, CSIRT_URL, WEB_URL } from './lib/env'
import { resolveLegacyRedirect } from './lib/legacy-redirects'
import { contentSecurityPolicy } from './lib/security-headers'
import { SITE_HEADER } from './lib/site-context'

const csirtHost = CSIRT_URL ? new URL(CSIRT_URL).host : null
const trustForwardedHost = Number(process.env.TRUST_PROXY_HOPS ?? 0) > 0

/**
 * Request pipeline for the public site (df18.co.id and csirt.df18.co.id served by one app):
 *  1. www → apex.
 *  2. Legacy WordPress/HESK URLs → single-hop 301 (or 410).
 *  3. `/id/...` → 301 to the unprefixed URL; trailing slashes → 301 without.
 *  4. On the main host, `/csirt/*` → 301 to the CSIRT host (when it has its own host).
 *  5. Rewrite to the internal route `/{locale}[/csirt]/...` and tag the request with the site.
 *  6. Per-request CSP nonce on request and response.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl
  const host =
    (trustForwardedHost && request.headers.get('x-forwarded-host')) ||
    request.headers.get('host') ||
    ''
  const site = csirtHost && host === csirtHost ? 'csirt' : 'corporate'
  const base = site === 'csirt' ? CSIRT_URL! : WEB_URL
  const { pathname, searchParams } = url

  // Generated metadata images are already locale-qualified.
  if (/^\/(id|en)\/opengraph-image/.test(pathname)) return NextResponse.next()

  if (host.startsWith('www.')) {
    return NextResponse.redirect(`${url.protocol}//${host.slice(4)}${pathname}${url.search}`, 301)
  }

  const legacy = resolveLegacyRedirect(site, pathname, searchParams, {
    webUrl: WEB_URL,
    csirtUrl: CSIRT_URL,
    adminUrl: ADMIN_URL,
  })
  if (legacy?.status === 410) return new NextResponse('Gone', { status: 410 })
  if (legacy) return NextResponse.redirect(new URL(legacy.location, base), 301)

  let path = pathname
  if (path === '/id' || path.startsWith('/id/')) path = path.slice(3) || '/'
  if (path.length > 1 && path.endsWith('/')) path = path.replace(/\/+$/, '')
  if (path !== pathname) return NextResponse.redirect(new URL(`${path}${url.search}`, base), 301)

  const isEnglish = path === '/en' || path.startsWith('/en/')
  const locale = isEnglish ? 'en' : 'id'
  const rest = isEnglish ? path.slice(3) || '/' : path

  if (site === 'corporate' && CSIRT_URL && (rest === '/csirt' || rest.startsWith('/csirt/'))) {
    const csirtPath = rest.slice('/csirt'.length) || '/'
    const target = isEnglish ? (csirtPath === '/' ? '/en' : `/en${csirtPath}`) : csirtPath
    return NextResponse.redirect(new URL(`${target}${url.search}`, CSIRT_URL), 301)
  }

  const internal = `/${locale}${site === 'csirt' ? '/csirt' : ''}${rest === '/' ? '' : rest}` || '/'

  const nonce = btoa(crypto.randomUUID())
  const csp = contentSecurityPolicy(nonce)
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('content-security-policy', csp)
  headers.set(SITE_HEADER, site)

  const target = request.nextUrl.clone()
  target.pathname = internal
  const response =
    internal === pathname
      ? NextResponse.next({ request: { headers } })
      : NextResponse.rewrite(target, { request: { headers } })
  response.headers.set('content-security-policy', csp)
  return response
}

export const config = {
  matcher: [
    // Pages: everything except Next internals, API routes and files with an extension.
    '/((?!api|_next/static|_next/image|apple-icon|.*\\..*).*)',
    // Legacy URLs that contain a dot.
    '/tims/:path*',
    '/wp-login.php',
    '/xmlrpc.php',
    '/wp-cron.php',
    '/wp-content/:path*',
    '/en/pgp-key.asc',
  ],
}
