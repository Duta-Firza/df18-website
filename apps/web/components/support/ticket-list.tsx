import { t as tr, type Locale } from '@df18/content'
import type { CustomerTicketSummary } from '@df18/ticketing'
import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { formatDateTime } from '@/lib/support/format'
import { StatusBadge } from './ui'

const columns = 'sm:grid-cols-[9.5rem_minmax(0,1fr)_auto_11rem_1rem]'

/** "My tickets": one row per ticket, the whole row links to the ticket. */
export async function TicketList({
  tickets,
  locale,
  link,
  emptyText,
}: {
  tickets: CustomerTicketSummary[]
  locale: Locale
  link: (trackingId: string) => string
  emptyText: string
}) {
  const t = await getTranslations({ locale, namespace: 'support.portal' })
  if (!tickets.length) {
    return (
      <p className="rounded-2xl border border-dashed border-line-strong px-5 py-10 text-center text-sm text-muted">
        {emptyText}
      </p>
    )
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface/60">
      <div
        aria-hidden
        className={`hidden gap-4 border-b border-line px-5 py-3 font-mono text-[11px] tracking-[0.15em] text-subtle uppercase sm:grid ${columns}`}
      >
        <span>{t('colTracking')}</span>
        <span>{t('colSubject')}</span>
        <span>{t('colStatus')}</span>
        <span>{t('colUpdated')}</span>
        <span />
      </div>
      <ul className="divide-y divide-line">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <Link
              href={link(ticket.trackingId)}
              className={`group grid gap-x-4 gap-y-1.5 px-5 py-4 transition-colors hover:bg-surface-2/70 sm:items-center ${columns}`}
            >
              <span className="font-mono text-xs text-primary">{ticket.trackingId}</span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium text-fg group-hover:text-primary">
                  {ticket.subject}
                </span>
                <span className="truncate text-xs text-subtle">
                  <span className="sr-only">{t('colCategory')}: </span>
                  {tr(ticket.categoryName, locale)}
                </span>
              </span>
              <span>
                <StatusBadge status={ticket.status} locale={locale} />
              </span>
              <span className="text-xs text-subtle">
                <span className="sr-only">{t('colUpdated')}: </span>
                <time dateTime={ticket.lastActivityAt}>
                  {formatDateTime(ticket.lastActivityAt, locale)}
                </time>
              </span>
              <ChevronRight
                className="hidden size-4 text-subtle transition-transform group-hover:translate-x-0.5 sm:block"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
