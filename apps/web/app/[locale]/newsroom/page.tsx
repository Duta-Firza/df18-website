import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderPage } from '@/components/blocks/render-page'
import { getCmsPage } from '@/lib/cms-page'
import { pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

export async function generateMetadata(): Promise<Metadata> {
  const [{ locale, ctx }, { page }] = await Promise.all([getLinker(), getCmsPage(['newsroom'])])
  if (!page) return {}
  return pageMetadata({
    locale,
    ctx,
    path: '/newsroom',
    title: page.seo.title ?? page.title,
    description: page.seo.description,
  })
}

export default async function NewsroomPage() {
  const { page } = await getCmsPage(['newsroom'])
  if (!page) notFound()
  return <RenderPage page={page} />
}
