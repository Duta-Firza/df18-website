import { ALLOW_INDEXING } from '@/lib/env'
import { siteBase, siteFromRequest } from '@/lib/request-site'

export function GET(request: Request) {
  const base = siteBase(siteFromRequest(request))
  const body = ALLOW_INDEXING
    ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`
    : // Review builds stay out of search engines until launch.
      'User-agent: *\nDisallow: /\n'
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
