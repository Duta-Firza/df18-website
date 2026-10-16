import type { IncidentDetails } from './incident'
import type { Locale, TicketPriority, TicketStatus } from './model'
import type { SlaMode, TimerState } from './sla'

/** Plain, serializable shapes handed to pages and client components (dates as ISO strings). */

export type LocalizedText = { id: string; en?: string }

export type TicketCategory = {
  id: string
  key: string
  name: LocalizedText
  description?: { id?: string; en?: string }
  visibility: 'public' | 'restricted'
  calendar: 'business' | '24x7'
  defaultPriority: TicketPriority
  /** Staff ids handling this category (staff views only; empty for the portal). */
  agentIds: string[]
  /** Round-robin new tickets over the agents. */
  autoAssign: boolean
  /** Extra recipients of new-ticket notifications. */
  notifyEmails: string[]
  active: boolean
  order: number
}

export type TicketChannel = 'portal' | 'guest' | 'staff' | 'csirt'

export type TicketEventType =
  | 'created'
  | 'status'
  | 'priority'
  | 'category'
  | 'assignee'
  | 'subject'
  | 'reopened'
  | 'closed_by_customer'
  | 'auto_closed'
  | 'sla_warning'
  | 'sla_breach'
  | 'csat'

export type TicketFile = {
  id: string
  filename: string
  mime: string
  size: number
  /** Attached to an internal note (staff only). */
  internal: boolean
  createdAt: string
}

export type MessageAuthor = {
  type: 'customer' | 'staff' | 'system'
  id?: string
  name?: string
  email?: string
}

export type TicketMessage = {
  id: string
  kind: 'reply' | 'note' | 'event'
  public: boolean
  author: MessageAuthor
  body?: string
  event?: { type: TicketEventType; from?: string; to?: string }
  attachments: TicketFile[]
  createdAt: string
}

export type StaffRef = { id: string; name: string; email: string }

/** One SLA clock as shown in the admin (computed at read time). */
export type SlaTimerView = {
  state: TimerState
  targetMinutes: number
  elapsedMs: number
  /** Negative once overdue. */
  remainingMs: number
  percent: number
  dueAt?: string
  metAt?: string
  breachedAt?: string
}

export type SlaView = { mode: SlaMode; firstResponse: SlaTimerView; resolution: SlaTimerView }

export type Csat = { rating: number; comment?: string; at: string }

export type TicketSummary = {
  id: string
  number: number
  trackingId: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  categoryId: string
  categoryName: LocalizedText
  channel: TicketChannel
  locale: Locale
  requester: { name: string; email: string; company?: string }
  assignee: StaffRef | null
  /** Customer spoke last and is waiting for an answer. */
  awaitingStaff: boolean
  replyCount: number
  lastActivityAt: string
  createdAt: string
  /** Absent for tickets created before SLA tracking. */
  sla?: SlaView
  /** Incident type + TLP for CSIRT reports (queue badges). */
  incident?: Pick<IncidentDetails, 'incidentType' | 'incidentTypeOther' | 'tlp' | 'impact'>
}

export type StaffTicket = TicketSummary & {
  requester: { name: string; email: string; company?: string; phone?: string; customerId?: string }
  tags: string[]
  firstResponseAt?: string
  lastStaffReplyAt?: string
  lastCustomerActivityAt?: string
  resolvedAt?: string
  closedAt?: string
  messages: TicketMessage[]
  incidentDetails?: IncidentDetails
  csat?: Csat
}

/** What a customer (or guest with a link) sees: public messages and files only, no staff internals. */
export type CustomerTicket = {
  id: string
  number: number
  trackingId: string
  subject: string
  status: TicketStatus
  priority: TicketPriority
  category: { id: string; key: string; name: LocalizedText }
  locale: Locale
  requester: { name: string; email: string; company?: string }
  createdAt: string
  lastActivityAt: string
  resolvedAt?: string
  closedAt?: string
  messages: CustomerMessage[]
  /** CSIRT report details as submitted by the reporter. */
  incident?: IncidentDetails
  csat?: Csat
  /** Show the satisfaction form (enabled, resolved/closed, not rated yet). */
  canRate: boolean
}

export type CustomerMessage = {
  id: string
  kind: 'reply' | 'event'
  author: { type: 'customer' | 'staff' | 'system'; name?: string }
  body?: string
  event?: { type: TicketEventType; from?: string; to?: string }
  attachments: Omit<TicketFile, 'internal'>[]
  createdAt: string
}

export type CustomerTicketSummary = Pick<
  CustomerTicket,
  'id' | 'number' | 'trackingId' | 'subject' | 'status' | 'priority' | 'createdAt' | 'lastActivityAt'
> & { categoryName: LocalizedText; awaitingCustomer: boolean }

export type CannedResponse = {
  id: string
  title: string
  body: LocalizedText
  categoryIds: string[]
  active: boolean
  order: number
}

export type TicketView = { id: string; ownerId: string; name: string; query: string; shared: boolean }

/** Who may see what in the admin: admins see everything, agents only their categories. */
export type StaffScope = { all: true } | { all: false; categoryIds: string[] }

/** Uploaded file as received by a server action / route (validated before anything is stored). */
export type UploadedFile = { name: string; type?: string; bytes: Buffer }
