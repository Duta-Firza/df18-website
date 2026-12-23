import { t as tr } from '@df18/content'
import { buttonVariants } from '@df18/ui/components/button'
import { Container, Section, SectionHeading } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import { ArrowLeft, ArrowRight, Check, ChevronDown, Info } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Icon } from '@/components/icon'
import { ContactCta } from '@/components/sections/contact-cta'
import { DraftNotice, PageHero } from '@/components/solutions/page-hero'
import { ctaEvent } from '@/lib/analytics'
import { getPillar, getService, getServices } from '@/lib/data'
import { routes } from '@/lib/links'
import { pillarTheme } from '@/lib/pillar-theme'
import { jsonLd, pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'

type Props = PageProps<'/[locale]/solutions/[pillar]/[service]'>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { pillar, service: slug } = await props.params
  const [{ locale, ctx }, service] = await Promise.all([getLinker(), getService(pillar, slug)])
  if (!service) return {}
  return pageMetadata({
    locale,
    ctx,
    path: routes.service(pillar, slug),
    title: service.name,
    description: service.summary,
  })
}

export default async function ServicePage(props: Props) {
  const { pillar: pillarKey, service: slug } = await props.params
  const [{ locale, link, ctx }, pillar, service] = await Promise.all([
    getLinker(),
    getPillar(pillarKey),
    getService(pillarKey, slug),
  ])
  if (!pillar || !service) notFound()

  const t = await getTranslations({ locale, namespace: 'service' })
  const nav = await getTranslations({ locale, namespace: 'nav' })
  const common = await getTranslations({ locale, namespace: 'common' })
  const theme = pillarTheme[pillar.key]
  const pillarName = tr(pillar.name, locale)
  const related = (await getServices(pillar.key)).filter((s) => s.slug !== service.slug)
  const serviceLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: tr(service.name, locale),
    description: tr(service.summary, locale),
    provider: { '@type': 'Organization', name: 'PT Duta Firza Mulia', url: ctx.webUrl },
    areaServed: 'ID',
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(serviceLd) }} />
      <PageHero
        crumbs={[
          { label: nav('solutions'), href: link(routes.solutions) },
          { label: pillarName, href: link(routes.pillar(pillar.key)) },
          { label: tr(service.name, locale) },
        ]}
        eyebrow={tr(service.headline, locale)}
        eyebrowClassName={theme.text}
        title={tr(service.name, locale)}
        lead={tr(service.summary, locale)}
        notice={service.draft ? <DraftNotice>{common('draftNotice')}</DraftNotice> : null}
        actions={
          <>
            <Link
              href={link(routes.contact)}
              className={buttonVariants({ size: 'lg' })}
              data-analytics={ctaEvent(routes.contact)}
            >
              {t('consult')}
              <ArrowRight aria-hidden />
            </Link>
            <Link
              href={link(routes.pillar(pillar.key))}
              className={buttonVariants({ variant: 'ghost', size: 'lg' })}
            >
              <ArrowLeft aria-hidden />
              {t('backTo', { pillar: pillarName })}
            </Link>
          </>
        }
        aside={
          <div className="overflow-hidden rounded-3xl border border-line-strong bg-surface/90 shadow-card">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span
                className={cn(
                  'flex size-10 items-center justify-center rounded-xl',
                  theme.bg,
                  theme.text,
                )}
              >
                <Icon name={service.icon} className="size-5" />
              </span>
              <span className="font-mono text-xs tracking-widest text-subtle uppercase">
                {t('featuresTitle')}
              </span>
            </div>
            <ul className="flex flex-col gap-3 p-5">
              {service.features.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-fg">
                  <Check className={cn('size-4 shrink-0', theme.text)} aria-hidden />
                  {tr(f.title, locale)}
                </li>
              ))}
            </ul>
          </div>
        }
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-5 text-lg leading-relaxed text-muted">
            {service.body.map((p, i) => (
              <p key={i} className={i === 0 ? 'text-xl text-fg' : undefined}>
                {tr(p, locale)}
              </p>
            ))}
            {service.reviewNote ? (
              <p className="mt-2 flex gap-2 rounded-xl border border-line bg-surface-2/60 p-4 text-sm text-muted">
                <Info className="mt-0.5 size-4 shrink-0 text-power" aria-hidden />
                {tr(service.reviewNote, locale)}
              </p>
            ) : null}
          </div>
          <aside className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
            <div className="card-glow flex flex-col gap-4 rounded-3xl p-6">
              <h2 className="text-lg font-semibold text-fg">{t('outcomesTitle')}</h2>
              <ul className="flex flex-col gap-3">
                {service.outcomes.map((o, i) => (
                  <li key={i} className="flex gap-3 text-sm text-muted">
                    <span
                      className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', theme.dot)}
                      aria-hidden
                    />
                    {tr(o, locale)}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </Section>

      <Section className="border-y border-line bg-surface/40">
        <Container className="flex flex-col gap-12">
          <SectionHeading eyebrow={tr(service.name, locale)} title={t('featuresTitle')} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {service.features.map((f, i) => (
              <li key={i} className="card-glow reveal flex flex-col gap-3 rounded-2xl p-6">
                <span className={cn('font-mono text-xs', theme.text)}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-lg font-semibold text-fg">{tr(f.title, locale)}</h3>
                <p className="text-sm leading-relaxed text-muted">{tr(f.description, locale)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {service.faqs.length ? (
        <Section>
          <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHeading
              eyebrow="FAQ"
              title={t('faqTitle')}
              className="lg:sticky lg:top-28 lg:self-start"
            />
            <div className="flex flex-col gap-3">
              {service.faqs.map((faq, i) => (
                <details key={i} className="card-glow group rounded-2xl" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-medium text-fg [&::-webkit-details-marker]:hidden">
                    {tr(faq.question, locale)}
                    <ChevronDown
                      className="size-4 shrink-0 text-subtle transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted">
                    {tr(faq.answer, locale)}
                  </p>
                </details>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {related.length ? (
        <Section className="pt-0">
          <Container className="flex flex-col gap-6">
            <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
              {t('relatedTitle')}
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={link(routes.service(pillar.key, s.slug))}
                    className="card-glow group flex items-center gap-4 rounded-2xl p-4"
                  >
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl',
                        theme.bg,
                        theme.text,
                      )}
                    >
                      <Icon name={s.icon} className="size-5" />
                    </span>
                    <span className="flex-1 text-sm font-medium text-fg">{tr(s.name, locale)}</span>
                    <ArrowRight
                      className="size-4 text-subtle transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      ) : null}

      <ContactCta />
    </>
  )
}
