import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export function StepsBlock({ data, locale }: BlockProps<'steps'>) {
  const cols =
    data.items.length >= 4
      ? 'md:grid-cols-4'
      : data.items.length === 3
        ? 'md:grid-cols-3'
        : 'md:grid-cols-2'
  return (
    <Section>
      <Container className="flex flex-col gap-12">
        <BlockHeading data={data} locale={locale} align="center" />
        <ol className={`relative grid gap-6 ${cols}`}>
          <div
            aria-hidden
            className="absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-primary/40 via-line-strong to-transparent md:block"
          />
          {data.items.map((step, i) => (
            <li key={i} className="reveal relative flex flex-col items-center gap-4 text-center">
              <span className="clip-hex relative flex size-12 items-center justify-center bg-surface font-mono text-sm font-semibold text-primary ring-1 ring-primary/40">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-lg font-semibold text-fg">{tr(step.title, locale)}</h3>
              <p className="text-sm leading-relaxed text-muted">{tr(step.description, locale)}</p>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  )
}
