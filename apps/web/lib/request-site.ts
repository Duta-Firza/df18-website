import { CSIRT_URL, WEB_URL } from './env'
import type { SiteContext } from './site-context'

/** Site context for route handlers (they bypass the proxy, so read the host directly). */
export function siteFromRequest(request: Request): SiteContext {
  const trustForwarded = Number(process.env.TRUST_PROXY_HOPS ?? 0) > 0
  const host =
    (trustForwarded && request.headers.get('x-forwarded-host')) || request.headers.get('host') || ''
  const csirtHost = CSIRT_URL ? new URL(CSIRT_URL).host : null
  return {
    site: csirtHost && host === csirtHost ? 'csirt' : 'corporate',
    webUrl: WEB_URL,
    csirtUrl: CSIRT_URL,
  }
}

export function siteBase(ctx: SiteContext) {
  return ctx.site === 'csirt' && ctx.csirtUrl ? ctx.csirtUrl : ctx.webUrl
}
