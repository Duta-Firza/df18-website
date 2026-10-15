import { t as tr, type Locale } from '@df18/content'
import { home } from '@df18/content/fixtures'
import { buttonVariants } from '@df18/ui/components/button'
import { Badge, Eyebrow, StatusDot } from '@df18/ui/components/eyebrow'
import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Ticker } from '@/components/layout/ticker'
import { getPillars } from '@/lib/content'
import { href, routes } from '@/lib/links'
import { HeroVisual } from './hero-visual'

const nodeMeta = {
  'cyber-security': 'SOC · MDR · VAPT',
  'digital-power': 'PLTS · BESS · IoT',
  'core-banking': 'Core · API · Compliance',
} as const

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'status' })
  const hero = home.hero
  const [a, b, c] = getPillars().map((p) => ({
    key: p.key,
    icon: p.icon,
    label: tr(p.name, locale),
    meta: nodeMeta[p.key],
  }))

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
          <Eyebrow>{tr(hero.eyebrow, locale)}</Eyebrow>
          <h1 className="text-[2.5rem] leading-[1.04] font-semibold tracking-tight text-fg sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            {tr(hero.titleLead, locale)}{' '}
            <span className="text-gradient">{tr(hero.titleHighlight, locale)}</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-muted">
            {tr(hero.description, locale)}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={href(locale, routes.solutions)} className={buttonVariants({ size: 'lg' })}>
              {tr(hero.primaryCta, locale)}
              <ArrowRight
                className="transition-transform group-hover/btn:translate-x-0.5"
                aria-hidden
              />
            </Link>
            <Link
              href={href(locale, routes.contact)}
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              {tr(hero.secondaryCta, locale)}
            </Link>
          </div>
          <dl className="mt-2 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line font-mono text-[11px]">
            {[a, b, c].map((node, i) => (
              <div key={node!.key} className="bg-surface/80 px-3 py-2.5">
                <dt className="text-subtle">[0{i + 1}]</dt>
                <dd className="mt-0.5 text-[10px] tracking-wider text-fg uppercase sm:text-[11px]">
                  {node!.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <HeroVisual nodes={[a!, b!, c!]} />
      </div>
      <Ticker />
    </section>
  )
}
