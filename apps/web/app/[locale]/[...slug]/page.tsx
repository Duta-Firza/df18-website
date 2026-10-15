import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container } from '@df18/ui/components/layout'
import { Construction } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { locales } from '@df18/content'
import { href } from '@/lib/links'
import { plannedPages } from '@/lib/planned-pages'
import { getLocale } from '@/lib/locale'

/**
 * Phase 1 review build: routes that are linked from the navigation but built in later phases
 * render a clear placeholder instead of a 404. In Phase 2 this becomes the CMS page route.
 */
const planned = plannedPages

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    Object.keys(planned).map((path) => ({ locale, slug: path.split('/') })),
  )
}

export async function generateMetadata(props: PageProps<'/[locale]/[...slug]'>): Promise<Metadata> {
  const { slug } = await props.params
  const locale = await getLocale()
  const page = planned[slug.join('/')]
  return page ? { title: page[locale] } : {}
}

export default async function PlannedPage(props: PageProps<'/[locale]/[...slug]'>) {
  const { slug } = await props.params
  const locale = await getLocale()
  const page = planned[slug.join('/')]
  if (!page) notFound()
  const copy =
    locale === 'id'
      ? {
          eyebrow: `Dibangun di Phase ${page.phase}`,
          body: 'Halaman ini sudah ada di struktur navigasi dan akan dibangun pada fase berikutnya sesuai rencana kerja.',
          back: 'Kembali ke beranda',
        }
      : {
          eyebrow: `Built in Phase ${page.phase}`,
          body: 'This page is part of the navigation structure and will be built in an upcoming phase of the work plan.',
          back: 'Back to home',
        }
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-60 mask-radial" />
      <Container className="flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
        <span className="clip-hex flex size-16 items-center justify-center bg-power/10 text-power">
          <Construction className="size-7" aria-hidden />
        </span>
        <Eyebrow className="text-power">{copy.eyebrow}</Eyebrow>
        <h1 className="text-4xl font-semibold text-fg sm:text-5xl">{page[locale]}</h1>
        <p className="max-w-lg text-muted">{copy.body}</p>
        <Link href={href(locale, '/')} className={buttonVariants({ variant: 'secondary' })}>
          {copy.back}
        </Link>
      </Container>
    </section>
  )
}
