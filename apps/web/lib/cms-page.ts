import 'server-only'
import type { Page, Site } from '@df18/content/blocks'
import { getPageDraft } from '@df18/db/admin'
import { draftMode } from 'next/headers'
import { cache } from 'react'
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

/** Uncached draft (or unpublished page) for draft-mode previews; deduplicated per request. */
const getDraftPage = cache((site: Site, slug: string): Promise<Page | null> =>
  getPageDraft(site, slug),
)

/** The published page, or — in draft mode (admin preview) — the latest draft. */
export async function getCmsPage(segments: string[]) {
  const key = pageKey(segments)
  const { isEnabled: preview } = await draftMode()
  return {
    ...key,
    page: preview ? await getDraftPage(key.site, key.slug) : await getPage(key.site, key.slug),
  }
}
