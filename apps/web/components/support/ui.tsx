import {
  statusLabel,
  tlpCode,
  type ImpactLevel,
  type TicketStatus,
  type TlpLevel,
} from '@df18/ticketing'
import { cn } from '@df18/ui/lib/cn'
import { CheckCircle2, Info, TriangleAlert } from 'lucide-react'
import type { ReactNode } from 'react'

/** Small presentational pieces shared by the support portal (usable from server and client). */

export const fieldClass =
  'w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm text-fg placeholder:text-subtle focus:border-primary focus:outline-none aria-invalid:border-danger disabled:opacity-60'

export const labelClass = 'flex flex-col gap-2 text-sm font-medium text-fg'

const tones = {
  success: { box: 'border-success/40 bg-success/10', icon: CheckCircle2, color: 'text-success' },
  info: { box: 'border-primary/40 bg-primary/10', icon: Info, color: 'text-primary' },
  danger: { box: 'border-danger/40 bg-danger/10', icon: TriangleAlert, color: 'text-danger' },
} as const

/** Inline notice (form results, page notices). Errors use role=alert, others role=status. */
export function Notice({
  tone = 'info',
  children,
  className,
  id,
}: {
  tone?: keyof typeof tones
  children: ReactNode
  className?: string
  id?: string
}) {
  const { box, icon: Icon, color } = tones[tone]
  return (
    <div
      id={id}
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed text-fg',
        box,
        className,
      )}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', color)} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

const statusTone: Record<TicketStatus, string> = {
  new: 'border-primary/40 bg-primary/10 text-primary',
  open: 'border-accent/40 bg-accent/10 text-accent',
  pending: 'border-power/50 bg-power/10 text-power',
  resolved: 'border-success/40 bg-success/10 text-success',
  closed: 'border-line-strong bg-surface-2 text-muted',
}

/** Ticket status in the customer's wording ("Awaiting your reply", …). */
export function StatusBadge({
  status,
  locale,
  className,
}: {
  status: TicketStatus
  locale: 'id' | 'en'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        statusTone[status],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {statusLabel(status, locale, 'customer')}
    </span>
  )
}

/** Card surface used for forms and side panels. */
export function Panel({
  className,
  children,
  as: Tag = 'div',
  ...rest
}: {
  className?: string
  children: ReactNode
  as?: 'div' | 'section' | 'aside'
  'aria-labelledby'?: string
}) {
  return (
    <Tag
      className={cn('rounded-2xl border border-line bg-surface/70 p-5 sm:p-6', className)}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** FIRST TLP 2.0 colours: the label in its colour on black, in both themes. */
const tlpTone: Record<TlpLevel, string> = {
  clear: 'text-white',
  green: 'text-[#33ff00]',
  amber: 'text-[#ffc000]',
  amber_strict: 'text-[#ffc000]',
  red: 'text-[#ff2b2b]',
}

export function TlpChip({ tlp, className }: { tlp: TlpLevel; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md bg-black px-2 py-0.5 font-mono text-xs font-semibold tracking-wide whitespace-nowrap ring-1 ring-white/15',
        tlpTone[tlp],
        className,
      )}
    >
      {tlpCode(tlp)}
    </span>
  )
}

/** Impact/priority colour cue (always paired with a text label). */
export const impactTone: Record<ImpactLevel, string> = {
  low: 'bg-subtle',
  medium: 'bg-primary',
  high: 'bg-power',
  critical: 'bg-danger',
}
