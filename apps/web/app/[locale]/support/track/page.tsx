import { normalizeTrackingId } from '@df18/ticketing/tracking'
import { buttonVariants } from '@df18/ui/components/button'
import { Container } from '@df18/ui/components/layout'
import { UserRound } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { SupportHeader } from '@/components/support/support-header'
import { TrackForm } from '@/components/support/track-form'
import { Notice, Panel } from '@/components/support/ui'
import { getCustomer } from '@/lib/customer-auth'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { one, supportCrumbs, supportPageMetadata } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  return supportPageMetadata('track', routes.supportTrack)
}

/** "Track my ticket": tracking ID + email → an emailed access link (neutral answer either way). */
export default async function TrackPage(props: PageProps<'/[locale]/support/track'>) {
  const sp = await props.searchParams
  const { locale, link } = await getLinker()
  const [t, portal, customer] = await Promise.all([
    getTranslations({ locale, namespace: 'support.track' }),
    getTranslations({ locale, namespace: 'support.portal' }),
    getCustomer(),
  ])
  const crumbs = await supportCrumbs({ label: t('title') })
  const prefill = normalizeTrackingId(one(sp.id)) ?? undefined

  return (
    <>
      <SupportHeader
        crumbs={crumbs}
        eyebrow={portal('eyebrow')}
        title={t('title')}
        lead={t('lead')}
      />
      <Container className="grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <section
          aria-labelledby="track-title"
          className="card-glow flex flex-col gap-6 rounded-3xl p-5 sm:p-9"
        >
          <h2 id="track-title" className="text-2xl font-semibold text-fg">
            {t('cardTitle')}
          </h2>
          {one(sp.link) === 'invalid' ? <Notice tone="danger">{t('linkInvalid')}</Notice> : null}
          <TrackForm locale={locale} defaultTrackingId={prefill} />
        </section>
        <aside className="flex flex-col gap-4">
          <Panel>
            <h2 className="mb-2 flex items-center gap-2 font-semibold text-fg">
              <UserRound className="size-4 text-primary" aria-hidden />
              {t('accountTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted">{t('accountBody')}</p>
            <Link
              href={link(customer ? routes.support : routes.supportLogin)}
              className={buttonVariants({ variant: 'secondary', size: 'sm', className: 'mt-4' })}
            >
              {customer ? portal('myTickets') : t('signIn')}
            </Link>
          </Panel>
        </aside>
      </Container>
    </>
  )
}
