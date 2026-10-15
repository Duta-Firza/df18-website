import { Container, Section } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { getFormatter, getTranslations } from 'next-intl/server'
import { listFeedItems } from '@/lib/data'
import { routes } from '@/lib/links'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

const categoryTone = {
  vulnerability: 'border-danger/30 text-danger',
  threat: 'border-power/30 text-power',
  strategy: 'border-banking/30 text-banking',
} as const

export async function ThreatFeedBlock({ data, locale, ctx, link }: BlockProps<'threatFeed'>) {
  const [t, common, format, items] = await Promise.all([
    getTranslations({ locale, namespace: 'blocks' }),
    getTranslations({ locale, namespace: 'common' }),
    getFormatter({ locale }),
    listFeedItems(ctx.site, data.limit, data.layout === 'compact' ? 2 : undefined),
  ])
  const compact = data.layout === 'compact'
  const list = items.length ? (
    <ol className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
      {items.map((item) => (
        <li key={item.id} className="border-b border-line last:border-b-0">
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="group grid grid-cols-[1fr_auto] items-start gap-x-4 gap-y-1.5 px-5 py-4 transition-colors hover:bg-surface-2"
          >
            <span className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-subtle">
              <span
                className={cn(
                  'rounded border px-1.5 py-0.5 tracking-wider uppercase',
                  categoryTone[item.category],
                )}
              >
                {t(item.category)}
              </span>
              {item.sourceName} ·{' '}
              {format.dateTime(new Date(item.publishedAt), { dateStyle: 'medium' })}
            </span>
            <ArrowUpRight
              className="row-span-3 mt-0.5 size-4 text-subtle transition-colors group-hover:text-primary"
              aria-hidden
            />
            <span className="text-sm font-medium text-fg">{item.title}</span>
            {!compact && item.summary ? (
              <span className="line-clamp-2 text-sm text-muted">{item.summary}</span>
            ) : null}
          </a>
        </li>
      ))}
    </ol>
  ) : (
    <p className="rounded-3xl border border-dashed border-line p-8 text-center text-sm text-muted">
      {t('feedEmpty')}
    </p>
  )

  if (compact) {
    const morePath = ctx.site === 'csirt' ? routes.threatFeed : routes.threatIntel
    return (
      <Section>
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div className="flex flex-col gap-6 lg:sticky lg:top-28">
            <BlockHeading data={data} locale={locale} />
            <Link
              href={link(morePath)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
            >
              {common('viewAll')} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          {list}
        </Container>
      </Section>
    )
  }
  return (
    <Section className="pt-12">
      <Container className="flex flex-col gap-10">
        <BlockHeading data={data} locale={locale} />
        {list}
      </Container>
    </Section>
  )
}
