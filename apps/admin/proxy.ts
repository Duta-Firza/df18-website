import { contentSecurityPolicy } from '@df18/security/csp'
import { getSessionCookie } from 'better-auth/cookies'
import ipaddr from 'ipaddr.js'
import { NextResponse, type NextRequest } from 'next/server'

/** Pages reachable without a session. */
const PUBLIC = ['/login', '/two-factor', '/forgot-password', '/reset-password']

const allowlist = (process.env.ADMIN_IP_ALLOWLIST ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean)
  .map((cidr) => (cidr.includes('/') ? ipaddr.parseCIDR(cidr) : ([ipaddr.parse(cidr), ipaddr.parse(cidr).kind() === 'ipv4' ? 32 : 128] as const)))

function clientIp(request: NextRequest) {
  const hops = Number(process.env.TRUST_PROXY_HOPS ?? 0)
  const chain = (request.headers.get('x-forwarded-for') ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return (hops > 0 ? chain[chain.length - hops] : undefined) ?? request.headers.get('x-real-ip') ?? ''
}

function allowed(ip: string) {
  if (!allowlist.length) return true
  if (!ipaddr.isValid(ip)) return false
  let addr = ipaddr.parse(ip)
  if (addr.kind() === 'ipv6' && (addr as ipaddr.IPv6).isIPv4MappedAddress()) addr = (addr as ipaddr.IPv6).toIPv4Address()
  return allowlist.some(([range, bits]) => range.kind() === addr.kind() && addr.match([range, bits] as never))
}

/**
 * Admin request pipeline: optional IP allowlist (ADMIN_IP_ALLOWLIST), a cheap session-cookie gate
 * (pages verify the session properly), and the per-request CSP nonce.
 */
export function proxy(request: NextRequest) {
  if (!allowed(clientIp(request))) return new NextResponse('Forbidden', { status: 403 })

  const { pathname, search } = request.nextUrl
  // Uploaded files are public (also served by the web app) and carry their own locked-down CSP.
  if (pathname.startsWith('/media/')) return NextResponse.next()
  // Ticket attachments: the route checks the session and sets its own `default-src 'none'; sandbox`
  // CSP; the page CSP (img-src 'self') already allows the same-origin thumbnails.
  if (pathname.startsWith('/api/tickets/files/')) return NextResponse.next()
  const isPublic = PUBLIC.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  if (!isPublic && !pathname.startsWith('/api/') && !getSessionCookie(request, { cookiePrefix: 'df18_staff' })) {
    const login = new URL('/login', request.url)
    if (pathname !== '/') login.searchParams.set('next', `${pathname}${search}`)
    return NextResponse.redirect(login)
  }

  const nonce = btoa(crypto.randomUUID())
  const media = [process.env.WEB_URL, process.env.S3_PUBLIC_URL].filter(Boolean).map((u) => new URL(u!).origin)
  const csp = contentSecurityPolicy(nonce, { img: media })
  const headers = new Headers(request.headers)
  headers.set('x-nonce', nonce)
  headers.set('content-security-policy', csp)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('content-security-policy', csp)
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|svg|jpg|webp|avif|ico|woff2?)$).*)'],
}
