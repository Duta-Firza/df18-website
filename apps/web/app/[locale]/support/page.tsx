import { t as tr } from '@df18/content'
import { listCustomerTickets, listPortalCategories } from '@df18/ticketing/queries'
import { buttonVariants } from '@df18/ui/components/button'
import { Eyebrow } from '@df18/ui/components/eyebrow'
import { Container, Section } from '@df18/ui/components/layout'
import { cn } from '@df18/ui/lib/cn'
import {
  ArrowRight,
  Clock,
  LifeBuoy,
  Mail,
  MailCheck,
  MessagesSquare,
  Phone,
  Plus,
  Search,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { PageHero } from '@/components/solutions/page-hero'
import { TicketList } from '@/components/support/ticket-list'
import { Notice, Panel } from '@/components/support/ui'
import { TrackEvent } from '@/components/track-event'
import { getCustomer } from '@/lib/customer-auth'
import { getSettings } from '@/lib/data'
import { routes } from '@/lib/links'
import { pageMetadata } from '@/lib/seo'
import { getLinker } from '@/lib/server-context'
import { one, supportCrumbs } from '@/lib/support/page-utils'

export async function generateMetadata(): Promise<Metadata> {
  const { locale, ctx } = await getLinker()
  const t = await getTranslations({ locale, namespace: 'support.meta' })
  return pageMetadata({
    locale,
    ctx,
    path: routes.support,
    title: t('title'),
    description: t('description'),
  })
}

/** Portal home: what support covers, entry points, and the signed-in customer's tickets. */
export default async function SupportPage(props: PageProps<'/[locale]/support'>) {
  const sp = await props.searchParams
  const { locale, link } = await getLinker()
  const [t, customer, categories, settings, crumbs] = await Promise.all([
    getTranslations({ locale, namespace: 'support.portal' }),
    getCustomer(),
    listPortalCategories(),
    getSettings(),
    supportCrumbs(),
  ])
  const filter = one(sp.status) === 'closed' ? 'closed' : 'active'
  const tickets = customer ? await listCustomerTickets(customer.email, { status: filter }) : []

  const verifyError = one(sp.error)
  const notice = verifyError ? (
    <Notice tone="danger">{t('verifyFailed')}</Notice>
  ) : one(sp.verified) === '1' && customer ? (
    <>
      <Notice tone="success">{t('verified')}</Notice>
      {/* The verification link signs the new customer in: registration is complete. */}
      <TrackEvent name="account_registered" />
    </>
  ) : one(sp.signedout) === '1' ? (
    <Notice>{t('signedOut')}</Notice>
  ) : null

  const steps = [
    { icon: LifeBuoy, title: t('how1Title'), body: t('how1Body') },
    { icon: MailCheck, title: t('how2Title'), body: t('how2Body') },
    { icon: MessagesSquare, title: t('how3Title'), body: t('how3Body') },
  ]

  return (
    <>
      <PageHero
        crumbs={crumbs}
        eyebrow={t('eyebrow')}
        title={t('title')}
        lead={t('lead')}
        notice={notice ? <div className="max-w-2xl">{notice}</div> : null}
        actions={
          <>
            <Link href={link(routes.supportNew)} className={buttonVariants({ size: 'lg' })}>
              <Plus aria-hidden />
              {t('newTicket')}
            </Link>
            <Link
              href={link(routes.supportTrack)}
              className={buttonVariants({ variant: 'secondary', size: 'lg' })}
            >
              <Search aria-hidden />
              {t('trackTicket')}
            </Link>
            <Link
              href={link(customer ? routes.supportAccount : routes.supportLogin)}
              className={buttonVariants({ variant: 'ghost', size: 'lg' })}
            >
              <UserRound aria-hidden />
              {customer ? t('account') : t('signInRegister')}
            </Link>
          </>
        }
        aside={
          <div className="glass flex flex-col gap-5 rounded-3xl border border-line p-6 lg:ml-auto lg:w-full lg:max-w-sm">
            <div className="flex flex-col gap-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-fg">
                <Clock className="size-4 text-primary" aria-hidden />
                {t('hoursTitle')}
              </p>
              <p className="text-sm text-muted">{tr(settings.officeHours, locale)}</p>
              <p className="flex items-center gap-2 text-sm text-muted">
                <span className="size-1.5 rounded-full bg-success" aria-hidden />
                {tr(settings.socHours, locale)}
              </p>
            </div>
            <div className="flex flex-col gap-2 border-t border-line pt-5">
              <p className="text-sm font-semibold text-fg">{t('contactTitle')}</p>
              {settings.phones.slice(0, 1).map((phone) => (
                <a
                  key={phone.value}
                  href={phone.href}
                  className="flex items-center gap-2 text-sm text-muted hover:text-fg"
                >
                  <Phone className="size-4 text-primary" aria-hidden />
                  {phone.value}
                </a>
              ))}
              {settings.emails.slice(0, 1).map((mail) => (
                <a
                  key={mail.value}
                  href={`mailto:${mail.value}`}
                  className="flex items-center gap-2 text-sm text-muted hover:text-fg"
                >
                  <Mail className="size-4 text-primary" aria-hidden />
                  {mail.value}
                </a>
              ))}
            </div>
          </div>
        }
      />

      {customer ? (
        <Section id="my-tickets" className="py-14 sm:py-16" aria-labelledby="my-tickets-title">
          <Container className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h2 id="my-tickets-title" className="text-2xl font-semibold text-fg sm:text-3xl">
                  {t('myTickets')}
                </h2>
                <p className="text-sm text-muted">
                  {t('myTicketsLead', { email: customer.email })}
                </p>
              </div>
              <nav
                aria-label={t('filterLabel')}
                className="flex rounded-xl border border-line bg-surface/60 p-1 text-sm"
              >
                {(['active', 'closed'] as const).map((value) => (
                  <Link
                    key={value}
                    href={`${link(routes.support)}?status=${value}#my-tickets`}
                    aria-current={filter === value ? 'page' : undefined}
                    scroll={false}
                    className={cn(
                      'rounded-lg px-4 py-1.5 transition-colors',
                      filter === value ? 'bg-surface-2 text-fg' : 'text-muted hover:text-fg',
                    )}
                  >
                    {t(value)}
                  </Link>
                ))}
              </nav>
            </div>
            <TicketList
              tickets={tickets}
              locale={locale}
              link={(id) => link(routes.supportTicket(id))}
              emptyText={filter === 'closed' ? t('emptyClosed') : t('emptyActive')}
            />
          </Container>
        </Section>
      ) : null}

      <Section className={cn('py-16 sm:py-20', customer && 'border-t border-line')}>
        <Container className="flex flex-col gap-10">
          <div className="flex max-w-3xl flex-col gap-3">
            <Eyebrow>{t('coversEyebrow')}</Eyebrow>
            <h2 className="text-3xl font-semibold text-fg sm:text-4xl">{t('coversTitle')}</h2>
            <p className="text-muted">{t('coversLead')}</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`${link(routes.supportNew)}?category=${c.key}`}
                  className="card-glow group flex h-full flex-col gap-3 rounded-2xl p-5"
                >
                  <span className="text-base font-semibold text-fg">{tr(c.name, locale)}</span>
                  {c.description ? (
                    <span className="text-sm leading-relaxed text-muted">
                      {tr({ id: c.description.id ?? '', en: c.description.en }, locale)}
                    </span>
                  ) : null}
                  <span className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wide text-subtle">
                      <Clock className="size-3.5" aria-hidden />
                      {c.calendar === '24x7'
                        ? t('hours247')
                        : t('hoursBusiness', { hours: tr(settings.officeHours, locale) })}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm text-primary">
                      {t('openInCategory')}
                      <ArrowRight
                        className="size-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden
                      />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="border-t border-line py-16 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="flex flex-col gap-8">
            <h2 className="text-3xl font-semibold text-fg sm:text-4xl">{t('howTitle')}</h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {steps.map(({ icon: Icon, title, body }, i) => (
                <li
                  key={title}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-surface/60 p-5"
                >
                  <span className="flex items-center justify-between">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="font-mono text-xs text-subtle">0{i + 1}</span>
                  </span>
                  <span className="font-semibold text-fg">{title}</span>
                  <span className="text-sm leading-relaxed text-muted">{body}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-col gap-4">
            <Panel className="border-danger/30 bg-danger/[0.06]">
              <div className="flex flex-col gap-3">
                <p className="flex items-center gap-2 font-semibold text-fg">
                  <ShieldAlert className="size-5 text-danger" aria-hidden />
                  {t('incidentTitle')}
                </p>
                <p className="text-sm leading-relaxed text-muted">{t('incidentBody')}</p>
                <Link
                  href={link(routes.reportIncident)}
                  className="inline-flex items-center gap-1 self-start text-sm font-medium text-danger underline-offset-4 hover:underline"
                >
                  {t('incidentCta')}
                  <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </div>
            </Panel>
            {customer ? null : (
              <Panel>
                <div className="flex flex-col gap-3">
                  <p className="font-semibold text-fg">{t('accountTitle')}</p>
                  <p className="text-sm leading-relaxed text-muted">{t('accountBody')}</p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      href={link(routes.supportLogin)}
                      className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                    >
                      {t('signIn')}
                    </Link>
                    <Link
                      href={link(routes.supportRegister)}
                      className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                    >
                      {t('register')}
                    </Link>
                  </div>
                </div>
              </Panel>
            )}
          </div>
        </Container>
      </Section>
    </>
  )
}
