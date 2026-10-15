import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { t as tr } from '@df18/content'
import { home } from '@df18/content/fixtures'
import { PillarsSection } from '@/components/home/pillars-section'
import { ContactCta } from '@/components/sections/contact-cta'
import { PageHero } from '@/components/solutions/page-hero'
import { href } from '@/lib/links'
import { getLocale } from '@/lib/locale'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav')
  return { title: t('solutions') }
}

export default async function SolutionsPage() {
  const locale = await getLocale()
  const nav = await getTranslations({ locale, namespace: 'nav' })
  return (
    <>
      <PageHero
        crumbs={[{ label: 'DF18', href: href(locale, '/') }, { label: nav('solutions') }]}
        eyebrow={tr(home.pillars.eyebrow, locale)}
        title={tr(home.pillars.title, locale)}
        lead={tr(home.pillars.description, locale)}
      />
      <PillarsSection locale={locale} />
      <ContactCta locale={locale} />
    </>
  )
}
