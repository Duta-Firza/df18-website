import 'server-only'
import type { Site } from '@df18/content/blocks'
import { getPage } from './data'

/**
 * Map the internal route path (after the locale) to a CMS page key.
 * `/csirt` → csirt/home, `/csirt/rfc2350` → csirt/rfc2350, `/about` → corporate/about.
 */
export function pageKey(segments: string[]): { site: Site; slug: string; path: string } {
  if (segments[0] === 'csirt') {
    const slug = segments.slice(1).join('/') || 'home'
    return { site: 'csirt', slug, path: `/${segments.join('/')}` }
  }
  const slug = segments.join('/') || 'home'
  return { site: 'corporate', slug, path: slug === 'home' ? '/' : `/${slug}` }
}

export async function getCmsPage(segments: string[]) {
  const key = pageKey(segments)
  return { ...key, page: await getPage(key.site, key.slug) }
}
