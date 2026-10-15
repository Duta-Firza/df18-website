import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderPage } from '@/components/blocks/render-page'
import { getCmsPage } from '@/lib/cms-page'
import { jsonLd, pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'
import { getSettings } from '@/lib/data'

export async function generateMetadata(): Promise<Metadata> {
  const [{ locale, ctx }, { page }] = await Promise.all([getLinker(), getCmsPage([])])
  if (!page) return {}
  return pageMetadata({
    locale,
    ctx,
    path: '/',
    title: page.seo.title,
    description: page.seo.description,
  })
}

export default async function HomePage() {
  const [{ page }, { ctx }, settings] = await Promise.all([
    getCmsPage([]),
    getLinker(),
    getSettings(),
  ])
  if (!page) notFound()
  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.companyName,
    alternateName: settings.brandName,
    url: ctx.webUrl,
    logo: `${ctx.webUrl}/brand/df18-logo.png`,
    email: settings.emails[0]?.value,
    telephone: settings.phones[0]?.value,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.address.lines.slice(0, 2).join(', '),
      addressLocality: 'Jakarta Selatan',
      postalCode: '12940',
      addressCountry: 'ID',
    },
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(organization) }}
      />
      <RenderPage page={page} />
    </>
  )
}
