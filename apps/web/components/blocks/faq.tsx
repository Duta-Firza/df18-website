import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { ChevronDown } from 'lucide-react'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export function FaqBlock({ data, locale }: BlockProps<'faq'>) {
  return (
    <Section>
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <BlockHeading data={data} locale={locale} className="lg:sticky lg:top-28 lg:self-start" />
        <div className="flex flex-col gap-3">
          {data.items.map((item, i) => (
            <details key={i} className="card-glow group rounded-2xl" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium text-fg [&::-webkit-details-marker]:hidden">
                {tr(item.question, locale)}
                <ChevronDown
                  className="size-4 shrink-0 text-subtle transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <p className="px-5 pb-5 text-sm leading-relaxed text-muted">
                {tr(item.answer, locale)}
              </p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  )
}
