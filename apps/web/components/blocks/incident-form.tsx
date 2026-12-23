import { Container, Section } from '@df18/ui/components/layout'
import { KeyRound, PhoneCall, Search } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { Panel } from '@/components/support/ui'
import { PGP_KEY_EVENT } from '@/lib/analytics'
import { getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { BlockHeading } from './heading'
import { IncidentForm } from './incident-form-client'
import type { BlockProps } from './types'

/**
 * DF18-CSIRT incident report form (CMS block on /report-incident). The section is the target of
 * the hero's `#incident-form` button; scroll-margin keeps its heading clear of the sticky header.
 */
export async function IncidentFormBlock({ data, locale, ctx, link }: BlockProps<'incidentForm'>) {
  const [t, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'incident' }),
    getSettings(),
  ])
  const keyUrl = `${ctx.csirtUrl ?? ctx.webUrl}/pgp-key.asc`
  const phone = settings.phones[0]
  const panelTitle = 'mb-2 flex items-center gap-2 font-semibold text-fg'

  return (
    <Section id="incident-form" className="scroll-mt-20 pt-12 pb-16 sm:pt-16 sm:pb-24">
      <Container className="flex flex-col gap-10">
        <BlockHeading data={data} locale={locale} />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:items-start">
          <div className="card-glow min-w-0 rounded-3xl p-5 sm:p-9">
            <Suspense fallback={null}>
              <IncidentForm
                locale={locale}
                privacyHref={link(routes.privacy)}
                keyUrl={keyUrl}
                csirtEmail={settings.csirt.email}
              />
            </Suspense>
          </div>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
            <Panel className="border-danger/30 bg-danger/[0.06]">
              <h3 className={panelTitle}>
                <PhoneCall className="size-4 text-danger" aria-hidden />
                {t('urgentTitle')}
              </h3>
              <p className="text-sm leading-relaxed text-muted">{t('urgentBody')}</p>
              {phone ? (
                <a
                  href={phone.href}
                  className="mt-2 inline-block font-mono text-sm font-medium text-fg hover:text-danger"
                >
                  {phone.value}
                </a>
              ) : null}
            </Panel>
            <Panel>
              <h3 className={panelTitle}>
                <KeyRound className="size-4 text-primary" aria-hidden />
                {t('sensitiveTitle')}
              </h3>
              <p className="text-sm leading-relaxed text-muted">
                {t('sensitiveBody', { email: settings.csirt.email })}
              </p>
              <dl className="mt-3 font-mono text-xs">
                <dt className="tracking-[0.15em] text-subtle uppercase">{t('fingerprint')}</dt>
                <dd className="mt-1 break-words text-fg">{settings.csirt.pgpFingerprint}</dd>
              </dl>
              <a
                href={keyUrl}
                download
                data-analytics={PGP_KEY_EVENT}
                className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t('keyDownload')}
              </a>
            </Panel>
            <Panel>
              <h3 className={panelTitle}>
                <Search className="size-4 text-primary" aria-hidden />
                {t('reportedTitle')}
              </h3>
              <p className="text-sm leading-relaxed text-muted">{t('reportedBody')}</p>
              <a
                href={link(routes.supportTrack)}
                className="mt-3 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t('reportedLink')}
              </a>
            </Panel>
          </aside>
        </div>
      </Container>
    </Section>
  )
}
