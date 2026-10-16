import type { Locale } from '@df18/content'
import {
  AUTO_CLOSE_RESOLVED_DAYS,
  formatBytes,
  isPreviewableImage,
  isTicketStatus,
  statusLabel,
  type CustomerMessage,
} from '@df18/ticketing'
import { cn } from '@df18/ui/lib/cn'
import { Download, Eye, FileText, Image as ImageIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Fragment } from 'react'
import { formatDateTime } from '@/lib/support/format'
import { linkify } from '@/lib/support/linkify'

/** Plain-text message body: escaped by React, line breaks kept, http(s) URLs clickable. */
export function MessageBody({ text }: { text: string }) {
  return (
    <div className="text-sm leading-relaxed break-words whitespace-pre-wrap text-fg">
      {linkify(text).map((part, i) =>
        part.type === 'link' ? (
          <a
            key={i}
            href={part.href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="break-all text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {part.value}
          </a>
        ) : (
          <Fragment key={i}>{part.value}</Fragment>
        ),
      )}
    </div>
  )
}

const fileUrl = (id: string, inline = false) =>
  `/api/support/files/${id}${inline ? '?inline=1' : ''}`

function Attachments({
  files,
  label,
  t,
}: {
  files: CustomerMessage['attachments']
  label: string
  t: (key: string, values?: Record<string, string | number>) => string
}) {
  return (
    <div className="mt-4 border-t border-line pt-3">
      <p className="mb-2 font-mono text-[11px] tracking-[0.15em] text-subtle uppercase">{label}</p>
      <ul className="flex flex-col gap-2">
        {files.map((f) => {
          const image = isPreviewableImage(f.mime)
          const Icon = image ? ImageIcon : FileText
          return (
            <li
              key={f.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-line bg-surface-2/50 px-3 py-2 text-sm"
            >
              <Icon className="size-4 shrink-0 text-subtle" aria-hidden />
              <a
                href={fileUrl(f.id)}
                download={f.filename}
                title={t('download', { name: f.filename })}
                className="inline-flex min-w-0 flex-1 items-center gap-2 text-fg hover:text-primary"
              >
                <span className="truncate">{f.filename}</span>
                <Download className="size-3.5 shrink-0 text-subtle" aria-hidden />
              </a>
              <span className="font-mono text-xs text-subtle">{formatBytes(f.size)}</span>
              {image ? (
                <a
                  href={fileUrl(f.id, true)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <Eye className="size-3.5" aria-hidden />
                  {t('preview')}
                </a>
              ) : null}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** The customer-visible conversation: replies as cards, public events as compact timeline lines. */
export async function TicketThread({
  messages,
  locale,
}: {
  messages: CustomerMessage[]
  locale: Locale
}) {
  const t = await getTranslations({ locale, namespace: 'support.ticket' })
  const lastIndex = messages.length - 1

  const eventText = (m: CustomerMessage): string | null => {
    const name = m.author.name || t('someone')
    switch (m.event?.type) {
      case 'status':
        return m.event.to && isTicketStatus(m.event.to)
          ? t('event_status', { status: statusLabel(m.event.to, locale, 'customer') })
          : null
      case 'reopened':
        return t('event_reopened', { name })
      case 'closed_by_customer':
        return t('event_closed_by_customer', { name })
      case 'auto_closed':
        return t('event_auto_closed', { days: AUTO_CLOSE_RESOLVED_DAYS })
      case 'created':
        return t('event_created')
      default:
        // Event types this page doesn't know (new ones, or staff-only ones like sla_* / csat
        // should they ever be public) are left out rather than shown half-translated.
        return null
    }
  }

  return (
    <ol className="relative flex flex-col gap-5">
      <span
        aria-hidden
        className="absolute top-2 bottom-2 left-[1.15rem] w-px bg-line sm:left-[1.4rem]"
      />
      {messages.map((m, i) => {
        const anchor = i === lastIndex ? 'latest' : undefined
        if (m.kind === 'event') {
          const text = eventText(m)
          if (!text) return null
          return (
            <li
              key={m.id}
              id={anchor}
              className="relative flex items-center gap-3 pl-1 text-xs text-muted sm:pl-2"
            >
              <span
                aria-hidden
                className="relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-bg sm:size-8"
              >
                <span className="size-1.5 rounded-full bg-subtle" />
              </span>
              <span>
                {text} ·{' '}
                <time dateTime={m.createdAt} className="text-subtle">
                  {formatDateTime(m.createdAt, locale)}
                </time>
              </span>
            </li>
          )
        }
        const staff = m.author.type === 'staff'
        const name = staff
          ? m.author.name
            ? t('staffName', { name: m.author.name })
            : t('staffFallback')
          : m.author.name || t('someone')
        const initial = (staff ? 'DF' : (m.author.name || '?').trim().charAt(0)).toUpperCase()
        return (
          <li key={m.id} id={anchor} className="relative flex gap-3 sm:gap-4">
            <span
              aria-hidden
              className={cn(
                'relative z-10 flex size-9 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold sm:size-11',
                staff
                  ? 'border-primary/50 bg-primary/15 text-primary'
                  : 'border-line-strong bg-surface-2 text-muted',
              )}
            >
              {initial}
            </span>
            <article
              className={cn(
                'min-w-0 flex-1 rounded-2xl border p-4 sm:p-5',
                staff ? 'border-primary/30 bg-primary/[0.06]' : 'border-line bg-surface/70',
              )}
            >
              <header className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="flex items-center gap-2 text-sm font-medium text-fg">
                  {name}
                  <span
                    className={cn(
                      'rounded-full border px-2 py-px font-mono text-[10px] tracking-wider uppercase',
                      staff ? 'border-primary/40 text-primary' : 'border-line-strong text-subtle',
                    )}
                  >
                    {staff ? t('staffBadge') : t('customerBadge')}
                  </span>
                </p>
                <time dateTime={m.createdAt} className="text-xs text-subtle">
                  {formatDateTime(m.createdAt, locale)}
                </time>
              </header>
              {m.body ? <MessageBody text={m.body} /> : null}
              {m.attachments.length ? (
                <Attachments
                  files={m.attachments}
                  label={t('attachments', { count: m.attachments.length })}
                  t={t}
                />
              ) : null}
            </article>
          </li>
        )
      })}
    </ol>
  )
}
