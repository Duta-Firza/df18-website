/**
 * Ticket lifecycle rules shared by the customer portal, the admin and the worker. Pure functions only
 * (no database), so they are unit-tested and behave the same everywhere.
 *
 *   new ──staff reply──▶ pending ◀──▶ open ──▶ resolved ──(7 days)──▶ closed
 *    ▲                     │  customer reply ▲      │ customer reply / reopen  │ reopen ≤ 30 days
 *    └─────────────────────┴─────────────────┴──────┴──────────────────────────┘
 */

export const ticketStatuses = ['new', 'open', 'pending', 'resolved', 'closed'] as const
export type TicketStatus = (typeof ticketStatuses)[number]

export const ticketPriorities = ['low', 'medium', 'high', 'critical'] as const
export type TicketPriority = (typeof ticketPriorities)[number]

/** Customers pick an urgency up to "high"; only staff escalate to critical. */
export const customerPriorities = ['low', 'medium', 'high'] as const satisfies readonly TicketPriority[]

export type Locale = 'id' | 'en'
export type Audience = 'staff' | 'customer'

/** Resolved tickets close automatically after this many days without a customer reply. */
export const AUTO_CLOSE_RESOLVED_DAYS = 7
/** Customers can reopen a closed ticket for this long; after that they open a new one. */
export const REOPEN_WINDOW_DAYS = 30
export const MAX_SUBJECT_LENGTH = 200
export const MAX_MESSAGE_LENGTH = 20_000

const DAY = 24 * 60 * 60 * 1000

const statusText: Record<TicketStatus, Record<Audience, Record<Locale, string>>> = {
  new: { staff: { id: 'Baru', en: 'New' }, customer: { id: 'Diterima', en: 'Received' } },
  open: {
    staff: { id: 'Diproses', en: 'Open' },
    customer: { id: 'Sedang diproses', en: 'In progress' },
  },
  pending: {
    staff: { id: 'Menunggu pelanggan', en: 'Awaiting customer' },
    customer: { id: 'Menunggu balasan Anda', en: 'Awaiting your reply' },
  },
  resolved: {
    staff: { id: 'Selesai', en: 'Resolved' },
    customer: { id: 'Selesai', en: 'Resolved' },
  },
  closed: { staff: { id: 'Ditutup', en: 'Closed' }, customer: { id: 'Ditutup', en: 'Closed' } },
}

export function statusLabel(status: TicketStatus, locale: Locale = 'id', audience: Audience = 'staff') {
  return statusText[status][audience][locale]
}

const priorityText: Record<TicketPriority, Record<Locale, string>> = {
  low: { id: 'Rendah', en: 'Low' },
  medium: { id: 'Sedang', en: 'Medium' },
  high: { id: 'Tinggi', en: 'High' },
  critical: { id: 'Kritis', en: 'Critical' },
}

export function priorityLabel(priority: TicketPriority, locale: Locale = 'id') {
  return priorityText[priority][locale]
}

export const isTicketStatus = (v: unknown): v is TicketStatus =>
  typeof v === 'string' && (ticketStatuses as readonly string[]).includes(v)
export const isTicketPriority = (v: unknown): v is TicketPriority =>
  typeof v === 'string' && (ticketPriorities as readonly string[]).includes(v)

/** Statuses that still need work (the default queue). */
export const activeStatuses = ['new', 'open', 'pending'] as const satisfies readonly TicketStatus[]
export const isActive = (status: TicketStatus) => (activeStatuses as readonly string[]).includes(status)

type Lifecycle = { status: TicketStatus; closedAt?: Date | string | null }

const closedFor = (t: Lifecycle, now: Date) =>
  t.closedAt ? now.getTime() - new Date(t.closedAt).getTime() : Number.POSITIVE_INFINITY

/** A customer may reply while the ticket is active or resolved, or closed within the reopen window. */
export function canCustomerReply(t: Lifecycle, now = new Date()): boolean {
  return t.status !== 'closed' || closedFor(t, now) <= REOPEN_WINDOW_DAYS * DAY
}

/** "Reopen" button: resolved, or closed within the reopen window. */
export function canCustomerReopen(t: Lifecycle, now = new Date()): boolean {
  return t.status === 'resolved' || (t.status === 'closed' && canCustomerReply(t, now))
}

/** "Close ticket" button: anything not closed yet. */
export function canCustomerClose(t: Lifecycle): boolean {
  return t.status !== 'closed'
}

/** Status after a customer writes: a brand-new ticket stays new; everything else (re)opens. */
export function statusAfterCustomerReply(status: TicketStatus): TicketStatus {
  return status === 'new' ? 'new' : 'open'
}

/** Default status offered after a staff reply (the composer lets the agent choose another). */
export const DEFAULT_STATUS_AFTER_STAFF_REPLY: TicketStatus = 'pending'

/** Statuses an agent can pick when sending a reply. */
export const staffReplyStatuses = ['open', 'pending', 'resolved', 'closed'] as const satisfies readonly TicketStatus[]

export type StatusPatch = {
  status: TicketStatus
  resolvedAt?: Date | null
  closedAt?: Date | null
}

/**
 * Fields to write when the status changes: resolved/closed timestamps are set on entry and cleared
 * when the ticket goes back to an active status.
 */
export function statusPatch(from: TicketStatus, to: TicketStatus, now = new Date()): StatusPatch {
  const patch: StatusPatch = { status: to }
  if (from === to) return patch
  if (to === 'resolved') patch.resolvedAt = now
  if (to === 'closed') patch.closedAt = now
  if (isActive(to)) {
    patch.resolvedAt = null
    patch.closedAt = null
  }
  if (to === 'resolved') patch.closedAt = null
  return patch
}

/** Whether the worker should auto-close a resolved ticket. */
export function shouldAutoClose(t: { status: TicketStatus; resolvedAt?: Date | string | null }, now = new Date()) {
  return (
    t.status === 'resolved' &&
    Boolean(t.resolvedAt) &&
    now.getTime() - new Date(t.resolvedAt!).getTime() >= AUTO_CLOSE_RESOLVED_DAYS * DAY
  )
}
