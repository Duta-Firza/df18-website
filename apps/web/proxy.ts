import { NextResponse, type NextRequest } from 'next/server'
import { contentSecurityPolicy } from './lib/security-headers'

/**
 * Request pipeline for the public site:
 *  1. `/id/...` → 301 to the unprefixed URL (Indonesian is the default locale).
 *  2. Unprefixed paths are rewritten to the internal `/id/...` route; `/en/...` passes through.
 *  3. A per-request nonce is generated and the strict CSP is attached to request and response,
 *     so Next.js can nonce its own scripts.
 * Legacy redirects and the csirt host rewrite are added in Phase 2.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Generated metadata images (e.g. /id/opengraph-image) are already locale-qualified.
  if (/^\/(id|en)\/opengraph-image/.test(pathname)) return NextResponse.next()

  if (pathname === '/id' || pathname.startsWith('/id/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 301)
  }

  const nonce = btoa(crypto.randomUUID())
  const csp = contentSecurityPolicy(nonce)
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('content-security-policy', csp)

  const isEnglish = pathname === '/en' || pathname.startsWith('/en/')
  let response: NextResponse
  if (isEnglish) {
    response = NextResponse.next({ request: { headers } })
  } else {
    const url = request.nextUrl.clone()
    url.pathname = `/id${pathname === '/' ? '' : pathname}`
    response = NextResponse.rewrite(url, { request: { headers } })
  }
  response.headers.set('content-security-policy', csp)
  return response
}

export const config = {
  // Everything except Next internals, API routes and files with an extension (static assets, icons).
  matcher: ['/((?!api|_next/static|_next/image|apple-icon|.*\\..*).*)'],
}
