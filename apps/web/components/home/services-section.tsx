import { t as tr, type Locale } from '@df18/content'
import { home } from '@df18/content/fixtures'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowUpRight, Check } from 'lucide-react'
import Link from 'next/link'
import { Icon } from '@/components/icon'
import { getServices } from '@/lib/content'
import { href, routes } from '@/lib/links'

const featured = [
  'managed-detection-response',
  'security-operations-center',
  'vulnerability-assessment',
  'penetration-testing',
  'digital-forensics-incident-response',
]

export function ServicesSection({ locale }: { locale: Locale }) {
  const copy = home.services
  const services = getServices('cyber-security').filter((s) => featured.includes(s.slug))
  return (
    <Section>
      <Container className="flex flex-col gap-14">
        <SectionHeading
          eyebrow={tr(copy.eyebrow, locale)}
          title={tr(copy.title, locale)}
          description={tr(copy.description, locale)}
        />
        <div className="grid auto-rows-[minmax(13rem,auto)] gap-4 md:grid-cols-2 lg:grid-cols-4">
          {services.map((service, i) => {
            const large = i === 0
            return (
              <Link
                key={service.slug}
                href={href(locale, routes.service(service.pillar, service.slug))}
                className={cn(
                  'card-glow reveal group relative flex flex-col justify-between gap-6 overflow-hidden rounded-3xl p-7',
                  large && 'md:col-span-2 lg:row-span-2',
                )}
              >
                {large ? <RadarSweep /> : null}
                <div className="relative flex items-start justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl border border-cyber/30 bg-cyber/10 text-cyber">
                    <Icon name={service.icon} className="size-5" />
                  </span>
                  <ArrowUpRight
                    className="size-5 text-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                    aria-hidden
                  />
                </div>
                {large ? (
                  <ul className="relative flex flex-col gap-2.5 font-mono text-xs text-muted sm:max-w-[60%]">
                    {service.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2">
                        <Check className="size-3.5 shrink-0 text-cyber" aria-hidden />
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

/** Decorative radar for the MDR tile. */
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
