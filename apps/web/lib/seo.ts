import { t as tr, type Locale, type Localized } from '@df18/content'
import type { Metadata } from 'next'
import { ALLOW_INDEXING } from './env'
import { absoluteUrl } from './links'
import type { SiteContext } from './site-context'

/**
 * Page metadata with canonical + hreflang alternates for the current host.
 * `path` is the canonical internal path (e.g. `/about`, `/csirt/rfc2350`).
 */
export function pageMetadata({
  locale,
  ctx,
  path,
  title,
  description,
  noindex = false,
  type = 'website',
}: {
  locale: Locale
  ctx: SiteContext
  path: string
  title?: Localized | string
  description?: Localized | string
  noindex?: boolean
  type?: 'website' | 'article'
}): Metadata {
  const resolve = (v?: Localized | string) =>
    v === undefined ? undefined : typeof v === 'string' ? v : tr(v, locale)
  const canonical = absoluteUrl(locale, path, ctx)
  const metaTitle = resolve(title)
  const metaDescription = resolve(description)
  return {
    ...(metaTitle ? { title: metaTitle } : {}),
    ...(metaDescription ? { description: metaDescription } : {}),
    alternates: {
      canonical,
      languages: {
        id: absoluteUrl('id', path, ctx),
        en: absoluteUrl('en', path, ctx),
        'x-default': absoluteUrl('id', path, ctx),
      },
    },
    openGraph: {
      type,
      url: canonical,
      ...(metaTitle ? { title: metaTitle } : {}),
      ...(metaDescription ? { description: metaDescription } : {}),
    },
    robots:
      ALLOW_INDEXING && !noindex ? { index: true, follow: true } : { index: false, follow: false },
  }
}

/** Serialize JSON-LD safely for a <script type="application/ld+json"> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
