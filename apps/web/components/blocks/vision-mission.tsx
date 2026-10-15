import { t as tr } from '@df18/content'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import type { BlockProps } from './types'

export function VisionMissionBlock({ data, locale }: BlockProps<'visionMission'>) {
  return (
    <Section>
      <Container className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <div className="card-glow flex flex-col gap-5 rounded-3xl p-8">
          <Eyebrow>{tr(data.visionLabel, locale)}</Eyebrow>
          <p className="font-display text-2xl leading-snug font-medium text-fg sm:text-3xl">
            {tr(data.vision, locale)}
          </p>
        </div>
        <div className="card-glow flex flex-col gap-5 rounded-3xl p-8">
          <Eyebrow>{tr(data.missionLabel, locale)}</Eyebrow>
          <ol className="flex flex-col gap-4">
            {data.missions.map((m, i) => (
              <li key={i} className="flex gap-4">
                <span className="font-mono text-sm text-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-muted">{tr(m, locale)}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  )
}
