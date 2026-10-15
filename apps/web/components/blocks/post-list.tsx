import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getFormatter, getTranslations } from 'next-intl/server'
import { listPosts } from '@/lib/data'
import { routes } from '@/lib/links'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export async function PostListBlock({ data, locale, link }: BlockProps<'postList'>) {
  const [t, common, format, { posts }] = await Promise.all([
    getTranslations({ locale, namespace: 'blocks' }),
    getTranslations({ locale, namespace: 'common' }),
    getFormatter({ locale }),
    listPosts(data.limit),
  ])
  // On the home page an empty list would only be noise; the newsroom shows an empty state instead.
  const isTeaser = data.limit <= 6
  if (!posts.length && isTeaser) return null
  return (
    <Section className={isTeaser ? undefined : 'pt-12'}>
      <Container className="flex flex-col gap-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <BlockHeading data={data} locale={locale} />
          {isTeaser ? (
            <Link
              href={link(routes.insights)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              {common('viewAll')} <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : null}
        </div>
        {posts.length ? (
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={link(routes.post(post.slug))}
                  className="card-glow group flex h-full flex-col gap-4 rounded-3xl p-7"
                >
                  <span className="font-mono text-[11px] tracking-wider text-subtle uppercase">
                    {t(`postType.${post.type}`)} ·{' '}
                    {format.dateTime(new Date(post.publishedAt), { dateStyle: 'medium' })}
                  </span>
                  <h3 className="text-xl leading-snug font-semibold text-fg group-hover:text-primary">
                    {tr(post.title, locale)}
                  </h3>
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted">
                    {tr(post.excerpt, locale)}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    {common('readMore')}{' '}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-dashed border-line p-8 text-center text-sm text-muted">
            {t('postsEmpty')}
          </p>
        )}
      </Container>
    </Section>
  )
}
