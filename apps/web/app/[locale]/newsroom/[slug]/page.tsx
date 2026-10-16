import { t as tr } from '@df18/content'
import { getPostForPreview } from '@df18/db/admin'
import { Container, Section } from '@df18/ui/components/layout'
import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { getFormatter, getTranslations } from 'next-intl/server'
import { proseClass } from '@/components/rich-text/prose'
import { RichText } from '@/components/rich-text/render'
import { ContactCta } from '@/components/sections/contact-cta'
import { PageHero } from '@/components/solutions/page-hero'
import { getPost } from '@/lib/data'
import { absoluteUrl, routes } from '@/lib/links'
import { jsonLd, pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

type Props = PageProps<'/[locale]/newsroom/[slug]'>

/** Published post, or in draft mode (admin preview) any post including drafts and scheduled ones. */
const loadPost = cache(async (slug: string) =>
  (await draftMode()).isEnabled ? getPostForPreview(slug) : getPost(slug),
)

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug } = await props.params
  const [{ locale, ctx }, post] = await Promise.all([getLinker(), loadPost(slug)])
  if (!post) return {}
  return pageMetadata({
    locale,
    ctx,
    path: routes.post(slug),
    title: post.title,
    description: post.excerpt,
    type: 'article',
  })
}

export default async function PostPage(props: Props) {
  const { slug } = await props.params
  const [{ locale, ctx, link }, post] = await Promise.all([getLinker(), loadPost(slug)])
  if (!post) notFound()
  const [t, nav, format, blocks] = await Promise.all([
    getTranslations({ locale, namespace: 'post' }),
    getTranslations({ locale, namespace: 'nav' }),
    getFormatter({ locale }),
    getTranslations({ locale, namespace: 'blocks' }),
  ])
  const title = tr(post.title, locale)
  const article = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: title,
    description: tr(post.excerpt, locale),
    datePublished: post.publishedAt,
    inLanguage: locale,
    mainEntityOfPage: absoluteUrl(locale, routes.post(slug), ctx),
    author: { '@type': 'Organization', name: post.author || 'DF18' },
    publisher: {
      '@type': 'Organization',
      name: 'PT Duta Firza Mulia',
      logo: { '@type': 'ImageObject', url: `${ctx.webUrl}/brand/df18-logo.png` },
    },
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
      <PageHero
        crumbs={[
          { label: 'DF18', href: link('/') },
          { label: nav('insights'), href: link(routes.insights) },
          { label: title },
        ]}
        eyebrow={`${blocks(`postType.${post.type}`)} · ${format.dateTime(new Date(post.publishedAt), { dateStyle: 'long' })}`}
        title={title}
        lead={tr(post.excerpt, locale)}
      />
      <Section className="py-14 sm:py-20">
        <Container>
          <article className={`${proseClass} mx-auto max-w-3xl`}>
            <RichText doc={tr(post.content, locale)} resolveLink={link} />
          </article>
          <div className="mx-auto mt-12 max-w-3xl border-t border-line pt-6">
            <Link
              href={link(routes.insights)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {t('back')}
            </Link>
          </div>
        </Container>
      </Section>
      <ContactCta />
    </>
  )
}
