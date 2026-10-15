import { t as tr } from '@df18/content'
import { Eyebrow, StatusDot } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import { getTranslations } from 'next-intl/server'
import { getSettings } from '@/lib/data'
import { Actions } from './actions'
import type { BlockProps } from './types'

export async function CsirtCalloutBlock({ data, locale, link }: BlockProps<'csirtCallout'>) {
  const [t, status, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'home' }),
    getTranslations({ locale, namespace: 'status' }),
    getSettings(),
  ])
  const phone = settings.phones[0]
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
              {data.eyebrow ? (
                <Eyebrow className="text-danger">{tr(data.eyebrow, locale)}</Eyebrow>
              ) : null}
              <h2 className="text-3xl leading-tight font-semibold text-fg sm:text-4xl">
                {tr(data.title, locale)}
              </h2>
              {data.description ? (
                <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                  {tr(data.description, locale)}
                </p>
              ) : null}
              {data.incidentTypes.length ? (
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-xs tracking-wider text-subtle uppercase">
                    {t('incidentTypes')}
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {data.incidentTypes.map((type) => (
                      <li
                        key={type}
                        className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-1.5 font-mono text-xs text-fg"
                      >
                        {type}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="pt-2">
                <Actions actions={data.actions} locale={locale} link={link} />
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
                    <a
                      href={`mailto:${settings.csirt.email}`}
                      className="text-primary hover:underline"
                    >
                      {settings.csirt.email}
                    </a>
                  </dd>
                </div>
                {phone ? (
                  <div>
                    <dt className="text-subtle">$ phone</dt>
                    <dd>
                      <a href={phone.href} className="text-fg hover:underline">
                        {phone.value}
                      </a>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="text-subtle">$ {t('pgp').toLowerCase().replace(/\s+/g, '_')}</dt>
                  <dd className="break-words text-fg">{settings.csirt.pgpFingerprint}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
