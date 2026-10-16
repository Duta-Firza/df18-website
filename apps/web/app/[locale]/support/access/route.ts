import { GRANT_COOKIE } from '@df18/ticketing/grants'
import { verifyAccessParam } from '@df18/ticketing/service'
import { NextResponse, type NextRequest } from 'next/server'
import { isLocale } from '@/i18n/request'
import { WEB_URL } from '@/lib/env'
import { href, routes } from '@/lib/links'
import { grantCookieOptions, grantValue } from '@/lib/support/access'

/**
 * Emailed ticket links (`/support/access?t=<trackingId>.<token>`): a valid link is exchanged for the
 * signed grant cookie, then the browser goes to the ticket page so the token leaves the address bar.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/[locale]/support/access'>) {
  const { locale: param } = await ctx.params
  const locale = isLocale(param) ? param : 'id'
  const go = (path: string) => {
    const response = NextResponse.redirect(new URL(path, WEB_URL), 303)
    response.headers.set('Cache-Control', 'no-store')
    return response
  }

  let result: Awaited<ReturnType<typeof verifyAccessParam>> = null
  try {
    result = await verifyAccessParam(request.nextUrl.searchParams.get('t'))
  } catch (error) {
    console.error('[support] access link check failed', error)
  }
  if (!result) return go(`${href(locale, routes.supportTrack)}?link=invalid`)

  const response = go(href(result.locale, routes.supportTicket(result.trackingId)))
  response.cookies.set(
    GRANT_COOKIE,
    grantValue(request.cookies.get(GRANT_COOKIE)?.value, result.ticketId),
    grantCookieOptions,
  )
  return response
}
