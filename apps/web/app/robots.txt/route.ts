import { ALLOW_INDEXING } from '@/lib/env'
import { siteBase, siteFromRequest } from '@/lib/request-site'

export function GET(request: Request) {
  const base = siteBase(siteFromRequest(request))
  // Support tickets and emailed access links are private; /support itself stays indexable.
  const disallow = [
    '/api/',
    '/support/tickets',
    '/en/support/tickets',
    '/support/access',
    '/en/support/access',
  ]
    .map((path) => `Disallow: ${path}\n`)
    .join('')
  const body = ALLOW_INDEXING
    ? `User-agent: *\nAllow: /\n${disallow}\nSitemap: ${base}/sitemap.xml\n`
    : // Review builds stay out of search engines until launch.
      'User-agent: *\nDisallow: /\n'
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
