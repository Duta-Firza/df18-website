import { t as tr, type Locale } from '@df18/content'
import { home, site } from '@df18/content/fixtures'
import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow, StatusDot } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import { FileText, Siren } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { href, routes } from '@/lib/links'

export async function CsirtSection({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: 'home' })
  const status = await getTranslations({ locale, namespace: 'status' })
  const copy = home.csirt
  return (
    <Section className="py-12 sm:py-16">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-line bg-bg-deep">
          <div aria-hidden className="bg-hex-grid absolute inset-0 -z-10 opacity-60 mask-radial" />
          <div
            aria-hidden
            className="absolute -top-48 -left-40 -z-10 size-[36rem] bg-[radial-gradient(circle,color-mix(in_oklab,var(--danger)_18%,transparent),transparent_62%)]"
          />
          <div
            aria-hidden
            className="absolute -right-40 -bottom-48 -z-10 size-[36rem] bg-[radial-gradient(circle,rgb(59_180_204/0.16),transparent_62%)]"
          />
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:p-16">
            <div className="flex flex-col gap-6">
              <Eyebrow className="text-danger">{tr(copy.eyebrow, locale)}</Eyebrow>
              <h2 className="text-3xl leading-tight font-semibold text-fg sm:text-4xl">
                {tr(copy.title, locale)}
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                {tr(copy.description, locale)}
              </p>
              <div className="flex flex-col gap-2">
                <p className="font-mono text-xs tracking-wider text-subtle uppercase">
                  {t('incidentTypes')}
                </p>
                <ul className="flex flex-wrap gap-2">
                  {copy.incidentTypes.map((type) => (
                    <li
                      key={type}
                      className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-1.5 font-mono text-xs text-fg"
                    >
                      {type}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={href(locale, routes.reportIncident)}
                  className={buttonVariants({ variant: 'danger', size: 'lg' })}
                >
                  <Siren aria-hidden />
                  {t('reportIncident')}
                </Link>
                <Link
                  href={href(locale, routes.rfc2350)}
                  className={buttonVariants({ variant: 'secondary', size: 'lg' })}
                >
                  <FileText aria-hidden />
                  {t('rfc2350')}
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface/90 font-mono text-sm shadow-card">
              <div className="flex items-center gap-2 border-b border-line px-4 py-3">
                <span className="size-2.5 rounded-full bg-danger/70" />
                <span className="size-2.5 rounded-full bg-power/70" />
                <span className="size-2.5 rounded-full bg-success/70" />
                <span className="ml-3 text-xs text-subtle">df18-csirt ~ contact</span>
              </div>
              <p className="flex items-center gap-2 px-5 pt-5 text-[13px] text-success">
                <StatusDot />
                <span>{status('csirt')} · 24/7</span>
              </p>
              <dl className="flex flex-col gap-4 p-5 text-[13px]">
                <div>
                  <dt className="text-subtle">$ email</dt>
                  <dd>
                    <a href={`mailto:${site.csirt.email}`} className="text-primary hover:underline">
                      {site.csirt.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">$ phone</dt>
                  <dd>
                    <a href={site.phones[0]?.href} className="text-fg hover:underline">
                      {site.phones[0]?.value}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">$ {t('pgp').toLowerCase().replace(/\s+/g, '_')}</dt>
                  <dd className="break-words text-fg">{site.csirt.pgpFingerprint}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
