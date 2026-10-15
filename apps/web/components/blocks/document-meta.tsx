import { t as tr } from '@df18/content'
import { Container } from '@df18/ui/components/layout'
import type { BlockProps } from './types'

export function DocumentMetaBlock({ data, locale }: BlockProps<'documentMeta'>) {
  return (
    <div className="border-b border-line bg-surface/50">
      <Container>
        <dl className="grid gap-px overflow-hidden py-6 font-mono text-xs sm:grid-cols-2 lg:grid-cols-4">
          {data.items.map((item, i) => (
            <div key={i} className="flex flex-col gap-1 py-2 sm:pr-6">
              <dt className="tracking-[0.15em] text-subtle uppercase">{tr(item.label, locale)}</dt>
              <dd className="break-words text-fg">{tr(item.value, locale)}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </div>
  )
}
