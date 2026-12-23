import { t as tr } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Icon } from '@/components/icon'
import { ContactCta } from '@/components/sections/contact-cta'
import { DraftNotice, PageHero } from '@/components/solutions/page-hero'
import { ctaEvent } from '@/lib/analytics'
import { getPillar, getPillars, getServices } from '@/lib/data'
import { routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import { pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

export async function generateMetadata(
  props: PageProps<'/[locale]/solutions/[pillar]'>,
): Promise<Metadata> {
  const { pillar: key } = await props.params
  const [{ locale, ctx }, pillar] = await Promise.all([getLinker(), getPillar(key)])
  if (!pillar) return {}
  return pageMetadata({
    locale,
    ctx,
    path: routes.pillar(key),
    title: pillar.name,
    description: pillar.summary,
  })
}

export default async function PillarPage(props: PageProps<'/[locale]/solutions/[pillar]'>) {
  const { pillar: key } = await props.params
  const [{ locale, link }, pillar] = await Promise.all([getLinker(), getPillar(key)])
  if (!pillar) notFound()
  const [services, pillars] = await Promise.all([getServices(pillar.key), getPillars()])

  const t = await getTranslations({ locale, namespace: 'pillar' })
  const nav = await getTranslations({ locale, namespace: 'nav' })
  const common = await getTranslations({ locale, namespace: 'common' })
  const theme = pillarTheme[pillar.key]
  const name = tr(pillar.name, locale)

  return (
    <>
      <PageHero
        crumbs={[
          { label: 'DF18', href: link('/') },
          { label: nav('solutions'), href: link(routes.solutions) },
          { label: name },
        ]}
        eyebrow={tr(pillar.tagline, locale)}
        eyebrowClassName={theme.text}
        title={name}
        lead={tr(pillar.intro, locale)}
        notice={pillar.draft ? <DraftNotice>{common('draftNotice')}</DraftNotice> : null}
        actions={
          <>
            <a
              href="#services"
              className={buttonVariants({ size: 'lg' })}
              data-analytics={ctaEvent('#services')}
            >
              {t('servicesTitle', { pillar: name })}
              <ArrowRight aria-hidden />
            </a>
            <Link
              href={link(routes.contact)}
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
              data-analytics={ctaEvent(routes.contact)}
            >
              {nav('contactUs')}
            </Link>
          </>
        }
        aside={
          <div
            className="relative mx-auto hidden aspect-square w-full max-w-sm lg:block"
            aria-hidden
          >
            <div
              className={cn(
                'absolute inset-0 rounded-full bg-radial to-transparent to-65%',
                theme.gradient,
              )}
            />
            <div
              className={cn('clip-hex absolute inset-[18%] border bg-surface/60', theme.border)}
            />
            <div
              className={cn(
                'clip-hex absolute inset-[26%] flex items-center justify-center',
                theme.bg,
                theme.text,
              )}
            >
              <Icon name={pillar.icon} className="size-20" strokeWidth={1.25} />
            </div>
            {services.slice(0, 6).map((s, i) => {
              const angle = (i / Math.min(services.length, 6)) * Math.PI * 2 - Math.PI / 2
              return (
                <span
                  key={s.slug}
                  className={cn(
                    'absolute flex size-11 bg-surface/90 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-xl border',
                    theme.border,
                    theme.text,
                  )}
                  style={{
                    left: `${50 + Math.cos(angle) * 46}%`,
                    top: `${50 + Math.sin(angle) * 46}%`,
                  }}
                >
                  <Icon name={s.icon} className="size-5" />
                </span>
              )
            })}
          </div>
        }
      />

      <Section id="services">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow={name} title={t('servicesTitle', { pillar: name })} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.slug}
                href={link(routes.service(pillar.key, service.slug))}
                className="card-glow reveal group flex flex-col gap-5 rounded-3xl p-7"
              >
                <div className="flex items-start justify-between">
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
                    className="size-5 text-subtle transition-colors group-hover:text-fg"
                    aria-hidden
                  />
                </div>
                <h3 className="text-xl font-semibold text-fg">{tr(service.name, locale)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tr(service.summary, locale)}</p>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-line bg-surface/40">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            eyebrow={t('whyTitle')}
            title={tr(pillar.tagline, locale)}
            className="lg:sticky lg:top-28 lg:self-start"
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {pillar.highlights.map((h, i) => (
              <li key={i} className="card-glow reveal flex flex-col gap-3 rounded-2xl p-6">
                <span className={cn('font-mono text-xs', theme.text)}>0{i + 1}</span>
                <h3 className="text-lg font-semibold text-fg">{tr(h.title, locale)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tr(h.description, locale)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section>
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow={name} title={t('approachTitle')} align="center" />
          <ol className="relative grid gap-6 md:grid-cols-4">
            <div
              aria-hidden
              className={cn(
                'absolute top-6 right-[12%] left-[12%] hidden h-px bg-gradient-to-r via-line-strong to-transparent md:block',
                theme.gradient,
              )}
            />
            {pillar.approach.map((step, i) => (
              <li key={i} className="reveal relative flex flex-col items-center gap-4 text-center">
                <span
                  className={cn(
                    'clip-hex relative flex size-12 items-center justify-center bg-surface font-mono text-sm font-semibold ring-1',
                    theme.text,
                    theme.ring,
                  )}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-[11px] tracking-widest text-subtle uppercase">
                  {t('step', { n: i + 1 })}
                </span>
                <h3 className="text-lg font-semibold text-fg">{tr(step.title, locale)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tr(step.description, locale)}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section className="pt-0">
        <Container className="flex flex-col gap-6">
          <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
            {t('otherPillars')}
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {pillars
              .filter((p) => p.key !== pillar.key)
              .map((p) => (
                <Link
                  key={p.key}
                  href={link(routes.pillar(p.key))}
                  className="card-glow group flex items-center gap-5 rounded-3xl p-6"
                >
                  <span
                    className={cn(
                      'clip-hex flex size-14 shrink-0 items-center justify-center',
                      pillarTheme[p.key].bg,
                      pillarTheme[p.key].text,
                    )}
                  >
                    <Icon name={p.icon} className="size-6" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-xl font-semibold text-fg">
                      {tr(p.name, locale)}
                    </span>
                    <span className="block text-sm text-muted">{tr(p.tagline, locale)}</span>
                  </span>
                  <ArrowRight
                    className="size-5 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-fg"
                    aria-hidden
                  />
                </Link>
              ))}
          </div>
        </Container>
      </Section>

      <ContactCta />
    </>
  )
}
