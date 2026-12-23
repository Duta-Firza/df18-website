import { t as tr } from '@df18/content'
import { listPortalCategories } from '@df18/ticketing/queries'
import { Container } from '@df18/ui/components/layout'
import { Clock, KeyRound, Lightbulb, ShieldAlert } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { SupportHeader } from '@/components/support/support-header'
import { TicketForm } from '@/components/support/ticket-form'
import { Panel } from '@/components/support/ui'
import { PGP_KEY_EVENT } from '@/lib/analytics'
import { getCustomer } from '@/lib/customer-auth'
import { getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { one, supportCrumbs, supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('new', routes.supportNew)
}

export default async function NewTicketPage(props: PageProps<'/[locale]/support/new'>) {
  const sp = await props.searchParams
  const { locale, link, ctx } = await getLinker()
  const [t, portal, meta, customer, categories, settings] = await Promise.all([
    getTranslations({ locale, namespace: 'support.form' }),
    getTranslations({ locale, namespace: 'support.portal' }),
    getTranslations({ locale, namespace: 'support.meta' }),
    getCustomer(),
    listPortalCategories(),
    getSettings(),
  ])
  const crumbs = await supportCrumbs({ label: meta('new') })
  const preselected = categories.find((c) => c.key === one(sp.category))

  return (
    <>
      <SupportHeader
        crumbs={crumbs}
        eyebrow={portal('eyebrow')}
        title={t('title')}
        lead={t('lead')}
      />
      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <section
          aria-labelledby="ticket-form-title"
          className="card-glow flex flex-col gap-6 rounded-3xl p-5 sm:p-9"
        >
          <div className="flex flex-col gap-2">
            <h2 id="ticket-form-title" className="text-2xl font-semibold text-fg">
              {t('cardTitle')}
            </h2>
            {customer ? null : (
              <p className="text-sm text-muted">
                {t.rich('signInHint', {
                  link: (chunks) => (
                    <Link
                      href={`${link(routes.supportLogin)}?next=${encodeURIComponent(link(routes.supportNew))}`}
                      className="text-primary underline underline-offset-4"
                    >
                      {chunks}
                    </Link>
                  ),
                })}
              </p>
            )}
          </div>
          <TicketForm
            locale={locale}
            categories={categories.map((c) => ({ id: c.id, name: tr(c.name, locale) }))}
            defaultCategoryId={preselected?.id}
            customer={customer ? { name: customer.name, email: customer.email } : null}
            privacyHref={link(routes.privacy)}
          />
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Panel>
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-fg">
              <Lightbulb className="size-4 text-primary" aria-hidden />
              {t('tipsTitle')}
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted marker:text-subtle">
              <li>{t('tip1')}</li>
              <li>{t('tip2')}</li>
              <li>{t('tip3')}</li>
              <li>
                {t('tip4')}{' '}
                <a
                  href={`${ctx.csirtUrl ?? ctx.webUrl}/pgp-key.asc`}
                  data-analytics={PGP_KEY_EVENT}
                  className="inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline"
                >
                  <KeyRound className="size-3.5" aria-hidden />
                  PGP
                </a>
              </li>
            </ul>
          </Panel>
          <Panel>
            <h2 className="mb-3 flex items-center gap-2 font-semibold text-fg">
              <Clock className="size-4 text-primary" aria-hidden />
              {t('hoursTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              {t('hoursBody', { hours: tr(settings.officeHours, locale) })}
            </p>
          </Panel>
          <Panel className="border-danger/30 bg-danger/[0.06]">
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-fg">
              <ShieldAlert className="size-4 text-danger" aria-hidden />
              {portal('incidentTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted">{portal('incidentBody')}</p>
            <Link
              href={link(routes.reportIncident)}
              className="mt-3 inline-block text-sm font-medium text-danger underline-offset-4 hover:underline"
            >
              {portal('incidentCta')}
            </Link>
          </Panel>
        </aside>
      </Container>
    </>
  )
}
