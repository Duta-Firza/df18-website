import { t as tr } from '@df18/content'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import type { BlockProps } from './types'

export function StatementBlock({ data, locale }: BlockProps<'statement'>) {
  return (
    <Section className="overflow-hidden border-y border-line bg-surface/40 py-16 sm:py-20">
      <div aria-hidden className="bg-hex-grid absolute inset-0 opacity-50 mask-radial" />
      <Container className="relative flex flex-col items-center gap-5 text-center">
        {data.eyebrow ? <Eyebrow>{tr(data.eyebrow, locale)}</Eyebrow> : null}
        <p className="text-gradient font-display text-4xl leading-tight font-semibold sm:text-6xl">
          {tr(data.text, locale)}
        </p>
        {data.caption ? (
          <p className="max-w-xl text-lg text-muted">{tr(data.caption, locale)}</p>
        ) : null}
      </Container>
    </Section>
  )
}
