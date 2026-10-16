import 'server-only'
import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { routes } from '@/lib/links'
import { pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

/** First value of a search param. */
export const one = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value

/** Metadata for portal subpages: titled, canonical, never indexed (forms, tickets, accounts). */
export async function supportPageMetadata(
  key: string,
  path: string,
  values?: Record<string, string>,
) {
  const { locale, ctx } = await getLinker()
  const t = await getTranslations({ locale, namespace: 'support.meta' })
  return pageMetadata({
    locale,
    ctx,
    path,
    title: t(key, values),
    noindex: true,
  }) satisfies Metadata
}

/** Breadcrumb trail DF18 › Support › … */
export async function supportCrumbs(...rest: { label: string; href?: string }[]) {
  const { locale, link } = await getLinker()
  const nav = await getTranslations({ locale, namespace: 'nav' })
  return [
    { label: 'DF18', href: link('/') },
    { label: nav('support'), href: rest.length ? link(routes.support) : undefined },
    ...rest,
  ]
}
