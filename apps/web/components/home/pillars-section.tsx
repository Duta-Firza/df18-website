import { t as tr, type Locale } from '@df18/content'
import { home } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Icon } from '@/components/icon'
import { getPillars, getServices } from '@/lib/content'
import { href, routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'

export async function PillarsSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' })
  const common = await getTranslations({ locale, namespace: 'common' })
  const copy = home.pillars
  return (
    <Section id="solutions">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={tr(copy.eyebrow, locale)}
          title={tr(copy.title, locale)}
          description={tr(copy.description, locale)}
        />
        <div className="grid gap-5 lg:grid-cols-3">
          {getPillars().map((pillar, i) => {
            const theme = pillarTheme[pillar.key]
            const services = getServices(pillar.key)
            return (
              <article
                key={pillar.key}
                className="card-glow reveal group flex flex-col overflow-hidden rounded-3xl"
              >
                <div className={cn('h-1 bg-gradient-to-r to-transparent', theme.gradient)} />
                <div className="relative flex flex-1 flex-col gap-6 p-7">
                  <div
                    aria-hidden
                    className={cn(
                      'absolute -top-32 -right-32 size-72 rounded-full bg-radial to-transparent to-70% opacity-70',
                      theme.gradient,
                    )}
                  />
                  <div className="relative flex items-start justify-between">
                    <span
                      className={cn(
                        'clip-hex flex size-14 items-center justify-center',
                        theme.bg,
                        theme.text,
                      )}
                    >
                      <Icon name={pillar.icon} className="size-6" />
                    </span>
                    <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                  </div>
                  <div className="relative flex flex-col gap-2">
                    <h3 className="text-2xl font-semibold text-fg">{tr(pillar.name, locale)}</h3>
                    <p className={cn('font-mono text-xs tracking-wider uppercase', theme.text)}>
                      {tr(pillar.tagline, locale)}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {tr(pillar.summary, locale)}
                    </p>
                  </div>
                  <ul className="relative flex flex-col divide-y divide-line border-y border-line">
                    {services.slice(0, 4).map((service) => (
                      <li key={service.slug}>
                        <Link
                          href={href(locale, routes.service(pillar.key, service.slug))}
                          className="group/item flex items-center gap-3 py-2.5 text-sm text-muted transition-colors hover:text-fg"
                        >
                          <Icon name={service.icon} className={cn('size-4 shrink-0', theme.text)} />
                          <span className="flex-1">{tr(service.name, locale)}</span>
                          <ArrowUpRight
                            className="size-3.5 opacity-0 transition-opacity group-hover/item:opacity-100"
                            aria-hidden
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="relative mt-auto flex items-center justify-between">
                    <span className="font-mono text-xs text-subtle">
                      {t('pillarServices', { count: services.length })}
                    </span>
                    <Link
                      href={href(locale, routes.pillar(pillar.key))}
                      className={cn(
                        'inline-flex items-center gap-1.5 text-sm font-semibold',
                        theme.text,
                      )}
                    >
                      {common('learnMore')}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                      <span className="sr-only">— {tr(pillar.name, locale)}</span>
                    </Link>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </Container>
    </Section>
  )
}
