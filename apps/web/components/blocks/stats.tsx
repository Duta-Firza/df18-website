import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { BlockHeading } from './heading'
import { StatsPanel } from './stats-panel'
import type { BlockProps } from './types'

export async function StatsBlock({ data, locale }: BlockProps<'stats'>) {
  const panel = await StatsPanel({
    stats: data.items,
    locale,
    note: data.note ? tr(data.note, locale) : undefined,
  })
  if (!panel) return null
  return (
    <Section className="py-14">
      <Container className="flex flex-col gap-10">
        <BlockHeading data={data} locale={locale} />
        {panel}
      </Container>
    </Section>
  )
}
