import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container } from '@df18/ui/components/layout'
import { Construction } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { RenderPage } from '@/components/blocks/render-page'
import { getCmsPage } from '@/lib/cms-page'
import { plannedPages } from '@/lib/planned-pages'
import { pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

type Props = PageProps<'/[locale]/[...slug]'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params
  const [{ locale, ctx }, { page, path }] = await Promise.all([getLinker(), getCmsPage(slug)])
  if (page) {
    return pageMetadata({
      locale,
      ctx,
      path,
      title: page.seo.title ?? page.title,
      description: page.seo.description,
      noindex: page.seo.noindex,
    })
  }
  const planned = plannedPages[slug.join('/')]
  return planned ? { title: planned[locale], robots: { index: false } } : {}
}

export default async function CmsPage(props: Props) {
  const { slug } = await props.params
  const { page } = await getCmsPage(slug)
  if (page) return <RenderPage page={page} />

  const planned = plannedPages[slug.join('/')]
  if (!planned) notFound()
  const { locale, link } = await getLinker()
  const copy =
    locale === 'id'
      ? {
          eyebrow: `Dibangun di Phase ${planned.phase}`,
          body: 'Halaman ini sudah ada di struktur navigasi dan akan dibangun pada fase berikutnya sesuai rencana kerja.',
          back: 'Kembali ke beranda',
        }
      : {
          eyebrow: `Built in Phase ${planned.phase}`,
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
        <h1 className="text-4xl font-semibold text-fg sm:text-5xl">{planned[locale]}</h1>
        <p className="max-w-lg text-muted">{copy.body}</p>
        <Link href={link('/')} className={buttonVariants({ variant: 'secondary' })}>
          {copy.back}
        </Link>
      </Container>
    </section>
  )
}
