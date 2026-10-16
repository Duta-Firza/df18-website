import { cn } from '@df18/ui/lib/cn'
import { formatBytes, isPreviewableImage, type TicketFile, type TicketMessage } from '@df18/ticketing'
import { Download, EyeOff, Lock, Paperclip } from 'lucide-react'
import { formatDateTime, formatRelative } from '@/lib/format'
import { eventText, eventTone } from './labels'
import { PlainText } from './plain-text'

const fileUrl = (id: string, inline = false) => `/api/tickets/files/${id}${inline ? '?inline=1' : ''}`

function When({ iso }: { iso: string }) {
  return (
    <time dateTime={iso} title={formatDateTime(iso)} className="text-xs whitespace-nowrap text-subtle">
      {formatRelative(iso)}
    </time>
  )
}

function Attachments({ files }: { files: TicketFile[] }) {
  if (!files.length) return null
  return (
    <ul className="mt-3 flex flex-col gap-2 border-t border-line pt-3" aria-label="Lampiran">
      {files.map((f) => (
        <li key={f.id} className="flex items-center gap-3 text-sm">
          {isPreviewableImage(f.mime) ? (
            <a href={fileUrl(f.id, true)} target="_blank" rel="noopener noreferrer" className="shrink-0" title="Buka pratinjau">
              {/* Same-origin, authorization-checked thumbnail (img-src 'self'); no optimizer for private files. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={fileUrl(f.id, true)} alt={`Pratinjau ${f.filename}`} loading="lazy" decoding="async" className="size-12 rounded-md border border-line object-cover" />
            </a>
          ) : (
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-md border border-line bg-surface-2 text-subtle">
              <Paperclip className="size-4" aria-hidden />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <a href={fileUrl(f.id)} className="block truncate text-fg hover:text-primary" download>
              {f.filename}
            </a>
            <span className="block text-xs text-subtle">
              {formatBytes(f.size)} · {f.mime}
              {f.internal ? ' · internal' : ''}
            </span>
          </span>
          <a href={fileUrl(f.id)} download aria-label={`Unduh ${f.filename}`} className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-subtle hover:bg-surface-2 hover:text-fg">
            <Download className="size-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  )
}

const initials = (name?: string) =>
  (name ?? '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('') || '?'

/** Conversation for staff: customer messages, staff replies, internal notes and change events. */
export function TicketThread({ messages, requesterEmail }: { messages: TicketMessage[]; requesterEmail: string }) {
  return (
    <ol className="flex flex-col gap-3" aria-label="Percakapan">
      {messages.map((m) => {
        if (m.kind === 'event') {
          return (
            <li key={m.id} className="flex items-start gap-2 px-2 text-xs text-muted sm:px-4">
              <span className={cn('mt-1.5 size-1.5 shrink-0 rounded-full', eventTone(m.event?.type))} aria-hidden />
              <span className={cn('flex-1', m.event?.type === 'sla_breach' && 'text-danger')}>
                {eventText(m)}
                {!m.public ? (
                  <span className="ml-1.5 inline-flex items-center gap-0.5 text-subtle" title="Tidak terlihat pelanggan">
                    <EyeOff className="size-3" aria-hidden />
                    <span className="sr-only">(tidak terlihat pelanggan)</span>
                  </span>
                ) : null}
              </span>
              <When iso={m.createdAt} />
            </li>
          )
        }
        const note = m.kind === 'note'
        const customer = m.author.type === 'customer'
        return (
          <li
            key={m.id}
            className={cn(
              'rounded-2xl border p-4 sm:p-5',
              note ? 'border-power/50 bg-power/5' : customer ? 'border-line bg-surface' : 'border-primary/30 bg-primary/5',
            )}
          >
            {note ? (
              <p className="mb-3 inline-flex items-center gap-1.5 rounded-md bg-power/15 px-2 py-0.5 text-xs font-medium text-power">
                <Lock className="size-3.5" aria-hidden /> Catatan internal — tidak terlihat pelanggan
              </p>
            ) : null}
            <div className="mb-3 flex items-start gap-3">
              <span
                aria-hidden
                className={cn(
                  'inline-flex size-8 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-medium',
                  customer ? 'bg-surface-2 text-muted' : note ? 'bg-power/20 text-power' : 'bg-primary/20 text-primary',
                )}
              >
                {initials(m.author.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-fg">{m.author.name ?? (customer ? 'Pelanggan' : 'Staf')}</span>
                <span className="block truncate text-xs text-subtle">
                  {customer ? `Pelanggan · ${m.author.email ?? requesterEmail}` : note ? 'Staf · catatan' : 'Staf · balasan ke pelanggan'}
                </span>
              </span>
              <When iso={m.createdAt} />
            </div>
            <PlainText text={m.body ?? ''} />
            <Attachments files={m.attachments} />
          </li>
        )
      })}
    </ol>
  )
}
