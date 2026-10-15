import { t as tr, type Locale } from '@df18/content'
import { home, threatItems } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { ArrowUpRight } from 'lucide-react'
import { getFormatter } from 'next-intl/server'

export async function ThreatsSection({ locale }: { locale: Locale }) {
  const format = await getFormatter({ locale })
  const copy = home.threats
  return (
    <Section>
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
        <SectionHeading
          className="lg:sticky lg:top-28"
          eyebrow={tr(copy.eyebrow, locale)}
          title={tr(copy.title, locale)}
          description={tr(copy.description, locale)}
        />
        <ol className="overflow-hidden rounded-3xl border border-line bg-surface font-mono shadow-card">
          {threatItems.map((item) => (
            <li key={item.id} className="border-b border-line last:border-b-0">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 transition-colors hover:bg-surface-2 sm:grid-cols-[10rem_1fr_auto]"
              >
                <span className="text-xs font-semibold text-primary sm:row-span-2 sm:self-start sm:pt-0.5 sm:text-sm">
                  {item.id}
                </span>
                <ArrowUpRight
                  className="size-4 text-subtle transition-colors group-hover:text-primary sm:col-start-3 sm:row-span-2 sm:row-start-1"
                  aria-hidden
                />
                <span className="col-span-2 font-sans text-sm text-fg sm:col-span-1 sm:col-start-2 sm:row-start-1">
                  {item.title}
                </span>
                <span className="col-span-2 text-[11px] text-subtle sm:col-span-1 sm:col-start-2">
                  {item.source} ·{' '}
                  {format.dateTime(new Date(item.publishedAt), { dateStyle: 'medium' })}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}
