import 'server-only'
import type { Site } from '@df18/content/blocks'
import { signPreview } from '@df18/security/revalidate'
import { CSIRT_URL, WEB_URL } from '@/lib/env'

/**
 * Public URLs of CMS pages and posts.
 * Corporate pages: `/` (home) or `/<slug>` on WEB_URL. CSIRT pages: `/` or `/<slug>` on CSIRT_URL when
 * the CSIRT site has its own host, otherwise `/csirt[/<slug>]` on WEB_URL.
 */
export function pagePublicPath(site: Site, slug: string): string {
  const rest = slug === 'home' ? '' : `/${slug}`
  if (site === 'csirt' && !CSIRT_URL) return `/csirt${rest}`
  return rest || '/'
}

export const siteBase = (site: Site) => (site === 'csirt' && CSIRT_URL ? CSIRT_URL : WEB_URL)

export const pagePublicUrl = (site: Site, slug: string) =>
  `${siteBase(site)}${pagePublicPath(site, slug)}`

export const postPublicPath = (slug: string) => `/newsroom/${slug}`

export const postPublicUrl = (slug: string) => `${WEB_URL}${postPublicPath(slug)}`

/** Signed, short-lived link that turns on draft mode on the public site and opens `path`. */
export function previewUrl(base: string, path: string): string {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret) throw new Error('REVALIDATE_SECRET belum dikonfigurasi — pratinjau tidak tersedia.')
  const { exp, sig } = signPreview(secret, path)
  return `${base}/api/preview?${new URLSearchParams({ path, exp: String(exp), sig })}`
}
