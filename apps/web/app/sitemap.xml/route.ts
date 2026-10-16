import { listPageSlugs, getPillars, getServices, listPosts } from '@/lib/data'
import { absoluteUrl, routes } from '@/lib/links'
import { siteFromRequest } from '@/lib/request-site'

/** Per-host sitemap with ID/EN alternates. */
export async function GET(request: Request) {
  const ctx = siteFromRequest(request)
  const entries: { path: string; lastmod?: string }[] = []
  for (const { slug, updatedAt } of await listPageSlugs(ctx.site)) {
    const path =
      ctx.site === 'csirt'
        ? slug === 'home'
          ? '/csirt'
          : `/csirt/${slug}`
        : slug === 'home'
          ? '/'
          : `/${slug}`
    entries.push({ path, lastmod: updatedAt })
  }
  if (ctx.site === 'corporate') {
    const [pillars, services, { posts }] = await Promise.all([
      getPillars(),
      getServices(),
      listPosts(500),
    ])
    entries.push({ path: routes.support })
    for (const p of pillars) entries.push({ path: `/solutions/${p.key}` })
    for (const s of services) entries.push({ path: `/solutions/${s.pillar}/${s.slug}` })
    for (const p of posts) entries.push({ path: `/newsroom/${p.slug}`, lastmod: p.publishedAt })
  }
  const urls = entries
    .map(({ path, lastmod }) => {
      const id = absoluteUrl('id', path, ctx)
      const en = absoluteUrl('en', path, ctx)
      return [
        '<url>',
        `<loc>${id}</loc>`,
        lastmod ? `<lastmod>${lastmod}</lastmod>` : '',
        `<xhtml:link rel="alternate" hreflang="id" href="${id}"/>`,
        `<xhtml:link rel="alternate" hreflang="en" href="${en}"/>`,
        `<xhtml:link rel="alternate" hreflang="x-default" href="${id}"/>`,
        '</url>',
      ].join('')
    })
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`
  return new Response(xml, {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  })
}
