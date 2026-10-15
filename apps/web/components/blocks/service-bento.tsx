import { t as tr } from '@df18/content'
import { Container, Section } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowUpRight, Check } from 'lucide-react'
import Link from 'next/link'
import { Icon } from '@/components/icon'
import { getServices } from '@/lib/data'
import { routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import { BlockHeading } from './heading'
import type { BlockProps } from './types'

export async function ServiceBentoBlock({ data, locale, link }: BlockProps<'serviceBento'>) {
  const all = await getServices()
  const services = data.services
    .map((ref) => all.find((s) => s.pillar === ref.pillar && s.slug === ref.slug))
    .filter((s) => s !== undefined)
  if (!services.length) return null
  return (
    <Section>
      <Container className="flex flex-col gap-14">
        <BlockHeading data={data} locale={locale} />
        <div className="grid auto-rows-[minmax(13rem,auto)] gap-4 md:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => {
            const large = i === 0
            const theme = pillarTheme[service.pillar]
            return (
              <Link
                key={service.slug}
                href={link(routes.service(service.pillar, service.slug))}
                className={cn(
                  'card-glow reveal group relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl p-7',
                  large && 'md:col-span-2 lg:row-span-2',
                )}
              >
                {large ? <RadarSweep /> : null}
                <div className="relative flex items-start justify-between">
                  <span
                    className={cn(
                      'flex size-11 items-center justify-center rounded-xl border',
                      theme.border,
                      theme.bg,
                      theme.text,
                    )}
                  >
                    <Icon name={service.icon} className="size-5" />
                  </span>
                  <ArrowUpRight
                    className="size-5 text-subtle transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </div>
                {large ? (
                  <ul className="relative flex flex-col gap-2.5 font-mono text-xs text-muted sm:max-w-[60%]">
                    {service.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2">
                        <Check className={cn('size-3.5 shrink-0', theme.text)} aria-hidden />
                        {tr(f.title, locale)}
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="relative flex flex-col gap-2">
                  <h3
                    className={cn(
                      'font-semibold text-fg',
                      large ? 'text-2xl sm:text-3xl' : 'text-lg',
                    )}
                  >
                    {tr(service.name, locale)}
                  </h3>
                  <p
                    className={cn(
                      'leading-relaxed text-muted',
                      large ? 'max-w-md text-base' : 'text-sm',
                    )}
                  >
                    {tr(service.summary, locale)}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </Container>
    </Section>
  )
}

/** Decorative radar for the lead tile. */
function RadarSweep() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute -right-16 -bottom-16 size-80 opacity-80 sm:-right-10 sm:-bottom-10"
    >
      <div className="absolute inset-0 rounded-full border border-cyber/20" />
      <div className="absolute inset-[18%] rounded-full border border-cyber/20" />
      <div className="absolute inset-[36%] rounded-full border border-cyber/25" />
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgb(var(--glow)/0.35)_50deg,transparent_60deg)] motion-safe:animate-[spin_5s_linear_infinite]" />
      <span className="absolute top-[30%] left-[28%] size-2 rounded-full bg-cyber shadow-[0_0_12px_var(--cyber)]" />
      <span className="absolute top-[58%] left-[64%] size-1.5 rounded-full bg-danger shadow-[0_0_12px_var(--danger)] motion-safe:animate-pulse" />
    </div>
  )
}
