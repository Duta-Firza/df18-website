import { t as tr } from '@df18/content'
import { listPosts } from '@/lib/data'
import { absoluteUrl } from '@/lib/links'
import { siteFromRequest } from '@/lib/request-site'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** RSS 2.0 feed of newsroom posts (Indonesian). */
export async function GET(request: Request) {
  const ctx = { ...siteFromRequest(request), site: 'corporate' as const }
  const { posts } = await listPosts(30)
  const items = posts
    .map((p) => {
      const url = absoluteUrl('id', `/newsroom/${p.slug}`, ctx)
      return `<item><title>${esc(tr(p.title, 'id'))}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${esc(tr(p.excerpt, 'id'))}</description></item>`
    })
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>DF18 Newsroom</title><link>${ctx.webUrl}/newsroom</link><description>Kabar dan insight dari DF18</description><language>id</language>\n${items}\n</channel></rss>\n`
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } })
}
