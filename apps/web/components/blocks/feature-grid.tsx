import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { Icon } from '@/components/icon'
import { getSettings } from '@/lib/data'
import { BlockHeading } from './heading'
import { StatsPanel } from './stats-panel'
import type { BlockProps } from './types'

const statsNote = {
  id: 'Angka bertanda * adalah contoh untuk review desain dan akan diisi melalui CMS.',
  en: 'Figures marked * are design placeholders and will be set through the CMS.',
}

export async function FeatureGridBlock({ data, locale, link }: BlockProps<'featureGrid'>) {
  const settings = data.withStats ? await getSettings() : null
  const cols = {
    2: 'sm:grid-cols-2',
    3: 'sm:grid-cols-2 lg:grid-cols-3',
    4: 'sm:grid-cols-2 lg:grid-cols-4',
  }[data.columns]
  const items = (
    <ul className={cn('grid gap-4', data.withStats ? 'sm:grid-cols-2' : cols)}>
      {data.items.map((item, i) => {
        const inner = (
          <>
            <span className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
              <Icon name={item.icon} className="size-5" />
            </span>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-fg">
              {tr(item.title, locale)}
              {item.href ? <ArrowUpRight className="size-4 text-subtle" aria-hidden /> : null}
            </h3>
            <p className="text-sm leading-relaxed text-muted">{tr(item.description, locale)}</p>
          </>
        )
        return (
          <li key={i} className={cn('reveal', data.withStats && i % 2 === 1 && 'sm:translate-y-8')}>
            {item.href ? (
              <Link
                href={link(item.href)}
                className="card-glow flex h-full flex-col gap-4 rounded-2xl p-6"
              >
                {inner}
              </Link>
            ) : (
              <div className="card-glow flex h-full flex-col gap-4 rounded-2xl p-6">{inner}</div>
            )}
          </li>
        )
      })}
    </ul>
  )

  if (data.withStats) {
    return (
      <Section className="border-y border-line bg-surface/40">
        <div aria-hidden className="bg-line-grid absolute inset-0 mask-fade-y" />
        <Container className="relative grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="flex flex-col gap-10">
            <BlockHeading data={data} locale={locale} />
            {settings ? (
              <StatsPanel
                stats={settings.stats ?? []}
                locale={locale}
                note={tr(statsNote, locale)}
              />
            ) : null}
          </div>
          {items}
        </Container>
      </Section>
    )
  }
  return (
    <Section>
      <Container className="flex flex-col gap-12">
        <BlockHeading data={data} locale={locale} />
        {items}
      </Container>
    </Section>
  )
}
