import { t as tr } from '@df18/content'
import { Badge, Eyebrow, StatusDot } from '@df18/ui/components/eyebrow'
import { getTranslations } from 'next-intl/server'
import { HeroVisual } from '@/components/home/hero-visual'
import { Ticker } from '@/components/layout/ticker'
import { getPillars } from '@/lib/data'
import { Actions } from './actions'
import type { BlockProps } from './types'

const nodeMeta = {
  'cyber-security': 'SOC · MDR · VAPT',
  'digital-power': 'PLTS · BESS · IoT',
  'core-banking': 'Core · API · Compliance',
} as const

export async function HeroBlock({ data, locale, link }: BlockProps<'hero'>) {
  const [t, pillars] = await Promise.all([
    getTranslations({ locale, namespace: 'status' }),
    getPillars(),
  ])
  const nodes = pillars
    .slice(0, 3)
    .map((p) => ({ key: p.key, icon: p.icon, label: tr(p.name, locale), meta: nodeMeta[p.key] }))

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="bg-hex-grid absolute inset-0 mask-radial opacity-70" />
        <div className="absolute -top-56 -left-56 size-[48rem] bg-[radial-gradient(circle,rgb(59_180_204/0.16),transparent_62%)]" />
        <div className="absolute -top-10 -right-56 size-[44rem] bg-[radial-gradient(circle,rgb(26_143_200/0.16),transparent_62%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-bg" />
      </div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:pt-20 lg:pb-24">
        <div className="flex flex-col gap-7">
          <div className="flex flex-wrap gap-2">
            <Badge>
              <StatusDot />
              {t('soc')} · {t('operational')}
            </Badge>
            <Badge>{t('iso')}</Badge>
            <Badge className="hidden sm:inline-flex">{t('csirt')}</Badge>
          </div>
          <Eyebrow>{tr(data.eyebrow, locale)}</Eyebrow>
          <h1 className="text-[2.5rem] leading-[1.04] font-semibold tracking-tight text-fg sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            {tr(data.titleLead, locale)}{' '}
            <span className="text-gradient">{tr(data.titleHighlight, locale)}</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            {tr(data.description, locale)}
          </p>
          <Actions actions={data.actions} locale={locale} link={link} />
          {nodes.length === 3 ? (
            <dl className="mt-2 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line font-mono text-[11px]">
              {nodes.map((node, i) => (
                <div key={node.key} className="bg-surface/80 px-3 py-2.5">
                  <dt className="text-subtle">[0{i + 1}]</dt>
                  <dd className="mt-0.5 text-[10px] tracking-wider text-fg uppercase sm:text-[11px]">
                    {node.label}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        {nodes.length === 3 ? <HeroVisual nodes={[nodes[0]!, nodes[1]!, nodes[2]!]} /> : null}
      </div>
      <Ticker />
    </section>
  )
}
