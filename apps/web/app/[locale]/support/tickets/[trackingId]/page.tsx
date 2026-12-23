import { t as tr } from '@df18/content'
import {
  canCustomerClose,
  canCustomerReopen,
  canCustomerReply,
  priorityLabel,
} from '@df18/ticketing'
import { getCustomerTicket } from '@df18/ticketing/queries'
import { normalizeTrackingId } from '@df18/ticketing/tracking'
import { Button, buttonVariants } from '@df18/ui/components/button'
import { Container } from '@df18/ui/components/layout'
import { CheckCircle2, Lock, Plus, RotateCcw, UserRound } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { cache, type ReactNode } from 'react'
import { CopyButton } from '@/components/blocks/copy-button'
import { CsatThanks } from '@/components/support/csat'
import { CsatForm } from '@/components/support/csat-form'
import { IncidentPanel } from '@/components/support/incident-details'
import { ReplyForm } from '@/components/support/reply-form'
import { SupportHeader } from '@/components/support/support-header'
import { TicketThread } from '@/components/support/ticket-thread'
import { Notice, Panel, StatusBadge, TlpChip } from '@/components/support/ui'
import { TrackEvent } from '@/components/track-event'
import { closeTicketAction, reopenTicketAction } from '@/lib/actions/support-tickets'
import { routes } from '@/lib/links'
import { getLinker } from '@/lib/server-context'
import { ticketAccess } from '@/lib/support/access'
import { formatDateTime } from '@/lib/support/format'
import { one, supportCrumbs, supportPageMetadata } from '@/lib/support/page-utils'

type Props = PageProps<'/[locale]/support/tickets/[trackingId]'>

/** Access is decided once per request (metadata and page share it). */
const loadAccess = cache(async (trackingId: string) => ticketAccess({ trackingId }))

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { trackingId: raw } = await props.params
  const trackingId = normalizeTrackingId(raw)
  const access = trackingId ? await loadAccess(trackingId) : null
  return access
    ? supportPageMetadata('ticket', routes.supportTicket(access.ticket.trackingId), {
        id: access.ticket.trackingId,
      })
    : supportPageMetadata('notFound', routes.supportTicket(trackingId ?? raw))
}

/**
 * One ticket as the customer sees it. Missing and inaccessible tickets look the same (404 with a
 * neutral message), so tracking IDs can't be probed.
 */
export default async function TicketPage(props: Props) {
  const [{ trackingId: raw }, sp] = await Promise.all([props.params, props.searchParams])
  const trackingId = normalizeTrackingId(raw)
  if (!trackingId) notFound()
  const { locale, link } = await getLinker()
  const access = await loadAccess(trackingId)
  if (!access) notFound()
  if (raw !== trackingId) redirect(link(routes.supportTicket(trackingId)))
  const ticket = await getCustomerTicket(access.ticket.id)
  if (!ticket) notFound()

  const [t, common, csatT, crumbs] = await Promise.all([
    getTranslations({ locale, namespace: 'support.ticket' }),
    getTranslations({ locale, namespace: 'support.common' }),
    getTranslations({ locale, namespace: 'support.csat' }),
    supportCrumbs({ label: ticket.trackingId }),
  ])

  const lifecycle = { status: ticket.status, closedAt: ticket.closedAt }
  const canReply = canCustomerReply(lifecycle)
  const canClose = canCustomerClose(lifecycle)
  const canReopen = canCustomerReopen(lifecycle)

  const noticeKey = one(sp.notice)
  const created = one(sp.created) === '1'
  const notice = created ? (
    <Notice tone="success">
      {t('createdNotice', { id: ticket.trackingId, email: ticket.requester.email })}
    </Notice>
  ) : noticeKey === 'replied' ? (
    <Notice tone="success">{t('repliedNotice')}</Notice>
  ) : noticeKey === 'closed' ? (
    <Notice tone="success">{t('closedNotice')}</Notice>
  ) : noticeKey === 'reopened' ? (
    <Notice tone="success">{t('reopenedNotice')}</Notice>
  ) : noticeKey === 'error' ? (
    <Notice tone="danger">{t('errorNotice')}</Notice>
  ) : null

  const details: [string, ReactNode][] = [
    [t('status'), <StatusBadge key="s" status={ticket.status} locale={locale} />],
    [t('category'), tr(ticket.category.name, locale)],
    [t('urgency'), priorityLabel(ticket.priority, locale)],
    [
      t('created'),
      <time key="c" dateTime={ticket.createdAt}>
        {formatDateTime(ticket.createdAt, locale)}
      </time>,
    ],
    [
      t('updated'),
      <time key="u" dateTime={ticket.lastActivityAt}>
        {formatDateTime(ticket.lastActivityAt, locale)}
      </time>,
    ],
    [
      t('requester'),
      ticket.requester.company
        ? `${ticket.requester.name} · ${ticket.requester.company}`
        : ticket.requester.name,
    ],
  ]

  const hidden = (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="ticketId" value={ticket.id} />
    </>
  )

  return (
    <>
      <SupportHeader
        crumbs={crumbs}
        eyebrow={
          <span className="inline-flex items-center gap-3">
            <span className="sr-only">{t('trackingId')}: </span>
            <span className="tracking-[0.12em]">{ticket.trackingId}</span>
            <CopyButton
              text={ticket.trackingId}
              label={common('copy')}
              copiedLabel={common('copied')}
            />
          </span>
        }
        title={ticket.subject}
        titleClassName="text-2xl sm:text-3xl break-words"
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <StatusBadge status={ticket.status} locale={locale} />
          {ticket.incident ? <TlpChip tlp={ticket.incident.tlp} /> : null}
          <span>{tr(ticket.category.name, locale)}</span>
          <span aria-hidden className="hidden text-subtle sm:inline">
            ·
          </span>
          <span>
            {t('created')}{' '}
            <time dateTime={ticket.createdAt}>{formatDateTime(ticket.createdAt, locale)}</time>
          </span>
        </div>
      </SupportHeader>

      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div className="flex min-w-0 flex-col gap-8">
          {notice}
          {/* Analytics: the confirmations after opening a ticket and after rating it. */}
          {created ? (
            <TrackEvent
              name="ticket_submitted"
              props={{
                category: ticket.category.key,
                signed_in: access.via === 'account' ? 'yes' : 'no',
              }}
            />
          ) : null}
          {noticeKey === 'rated' && ticket.csat ? (
            <TrackEvent name="csat_submitted" props={{ rating: ticket.csat.rating }} />
          ) : null}
          {ticket.incident ? (
            <IncidentPanel
              incident={ticket.incident}
              organization={ticket.requester.company}
              locale={locale}
            />
          ) : null}
          <section aria-labelledby="conversation-title" className="flex flex-col gap-5">
            <h2 id="conversation-title" className="text-xl font-semibold text-fg">
              {t('conversation')}
            </h2>
            <TicketThread messages={ticket.messages} locale={locale} />
          </section>

          {ticket.csat || ticket.canRate ? (
            // Target of the "Rate this ticket" link in the resolved email (…#csat).
            <section
              id="csat"
              aria-labelledby="csat-title"
              className="flex scroll-mt-24 flex-col gap-5 rounded-3xl border border-power/30 bg-power/[0.05] p-5 sm:p-8"
            >
              {ticket.csat ? (
                <CsatThanks csat={ticket.csat} locale={locale} />
              ) : (
                <>
                  <div className="flex flex-col gap-1">
                    <h2 id="csat-title" className="text-xl font-semibold text-fg">
                      {csatT('title')}
                    </h2>
                    <p className="text-sm text-muted">{csatT('lead')}</p>
                  </div>
                  <CsatForm locale={locale} ticketId={ticket.id} />
                </>
              )}
            </section>
          ) : null}

          <section
            aria-labelledby="reply-title"
            className="card-glow flex flex-col gap-5 rounded-3xl p-5 sm:p-8"
          >
            {canReply ? (
              <>
                <h2 id="reply-title" className="text-xl font-semibold text-fg">
                  {t('replyTitle')}
                </h2>
                <ReplyForm
                  key={ticket.messages.length}
                  locale={locale}
                  ticketId={ticket.id}
                  reopens={ticket.status === 'resolved' || ticket.status === 'closed'}
                />
              </>
            ) : (
              <>
                <h2
                  id="reply-title"
                  className="flex items-center gap-2 text-xl font-semibold text-fg"
                >
                  <Lock className="size-5 text-subtle" aria-hidden />
                  {t('replyClosedTitle')}
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  {t('replyClosed', { id: ticket.trackingId })}
                </p>
                <Link
                  href={link(routes.supportNew)}
                  className={buttonVariants({ className: 'self-start' })}
                >
                  <Plus aria-hidden />
                  {t('newTicket')}
                </Link>
              </>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-24">
          <Panel>
            <dl className="flex flex-col gap-3 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex flex-col gap-1">
                  <dt className="font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">
                    {label}
                  </dt>
                  <dd className="break-words text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          {canClose || canReopen ? (
            <Panel>
              <h2 className="mb-3 font-semibold text-fg">{t('actionsTitle')}</h2>
              <div className="flex flex-col gap-4">
                {canReopen ? (
                  <form action={reopenTicketAction} className="flex flex-col gap-2">
                    {hidden}
                    <p className="text-sm leading-relaxed text-muted">{t('reopenHint')}</p>
                    <Button type="submit" variant="secondary" size="sm" className="self-start">
                      <RotateCcw aria-hidden />
                      {t('reopen')}
                    </Button>
                  </form>
                ) : null}
                {canClose ? (
                  <form action={closeTicketAction} className="flex flex-col gap-2">
                    {hidden}
                    <p className="text-sm leading-relaxed text-muted">{t('closeHint')}</p>
                    <Button type="submit" variant="secondary" size="sm" className="self-start">
                      <CheckCircle2 aria-hidden />
                      {t('close')}
                    </Button>
                  </form>
                ) : null}
              </div>
            </Panel>
          ) : null}

          <p className="flex gap-2 px-1 text-xs leading-relaxed text-subtle">
            <UserRound className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            {access.via === 'account' ? t('accessAccount') : t('accessGuest')}
          </p>
          <Link
            href={link(routes.support)}
            className="px-1 text-sm text-primary underline-offset-4 hover:underline"
          >
            ← {t('backToSupport')}
          </Link>
        </aside>
      </Container>
    </>
  )
}
