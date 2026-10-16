import { can } from '@df18/auth/permissions'
import { connectDb } from '@df18/db'
import {
  CannedResponseModel,
  TicketCategoryModel,
  TicketFileModel,
  TicketMessageModel,
  TicketModel,
  TicketViewModel,
} from '@df18/db/models'
import mongoose, { isValidObjectId, type PipelineStage } from 'mongoose'
import type { IncidentDetails } from './incident'
import { activeStatuses, isTicketPriority, isTicketStatus, type TicketPriority, type TicketStatus } from './model'
import { calendarOf, getSupportSettings } from './settings'
import { timerStatus, type BusinessCalendar, type SlaMode, type SlaTimer } from './sla'
import { normalizeTrackingId } from './tracking'
import type {
  CannedResponse,
  Csat,
  SlaTimerView,
  SlaView,
  CustomerMessage,
  CustomerTicket,
  CustomerTicketSummary,
  StaffRef,
  StaffScope,
  StaffTicket,
  TicketCategory,
  TicketFile,
  TicketMessage,
  TicketSummary,
  TicketView,
} from './types'

/**
 * Read side of ticketing. Two audiences, kept apart on purpose:
 *  - customer functions select only public messages and non-internal files at the query level;
 *  - staff functions take a StaffScope and return nothing outside it.
 */

type Doc = Record<string, unknown> & { _id: unknown }

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : d ? String(d) : undefined)
const sid = (v: unknown) => String(v)
const oid = (id: string) => new mongoose.Types.ObjectId(id)
export const isId = (id: unknown): id is string => typeof id === 'string' && isValidObjectId(id) && /^[a-f0-9]{24}$/.test(id)

// ---------------------------------------------------------------------------------------------
// Mapping

function toCategory(d: Doc): TicketCategory {
  return {
    id: sid(d._id),
    key: String(d.key),
    name: d.name as TicketCategory['name'],
    description: (d.description as TicketCategory['description']) ?? undefined,
    visibility: (d.visibility as TicketCategory['visibility']) ?? 'public',
    calendar: (d.calendar as TicketCategory['calendar']) ?? 'business',
    defaultPriority: (d.defaultPriority as TicketPriority) ?? 'medium',
    agentIds: (d.agentIds as string[]) ?? [],
    autoAssign: Boolean(d.autoAssign),
    notifyEmails: (d.notifyEmails as string[]) ?? [],
    active: d.active !== false,
    order: Number(d.order ?? 0),
  }
}

function toFile(d: Doc): TicketFile {
  return {
    id: sid(d._id),
    filename: String(d.filename),
    mime: String(d.mime),
    size: Number(d.size),
    internal: Boolean(d.internal),
    createdAt: iso(d.createdAt)!,
  }
}

function toMessage(d: Doc, files: Map<string, TicketFile>): TicketMessage {
  const event = d.event as { type?: string; from?: string; to?: string } | undefined
  return {
    id: sid(d._id),
    kind: d.kind as TicketMessage['kind'],
    public: Boolean(d.public),
    author: d.author as TicketMessage['author'],
    body: (d.body as string) ?? undefined,
    event: event?.type ? (event as TicketMessage['event']) : undefined,
    attachments: ((d.attachmentIds as unknown[]) ?? [])
      .map((id) => files.get(sid(id)))
      .filter((f): f is TicketFile => Boolean(f)),
    createdAt: iso(d.createdAt)!,
  }
}

type RawTimer = Partial<Record<keyof SlaTimer, unknown>>
const date = (v: unknown) => (v ? new Date(v as string) : null)

function timerView(raw: RawTimer, mode: SlaMode, calendar: BusinessCalendar, now: Date): SlaTimerView {
  const t: SlaTimer = {
    targetMinutes: Number(raw.targetMinutes ?? 0),
    elapsedMs: Number(raw.elapsedMs ?? 0),
    runningSince: date(raw.runningSince),
    dueAt: date(raw.dueAt),
    warnAt: date(raw.warnAt),
    metAt: date(raw.metAt),
    warnedAt: date(raw.warnedAt),
    breachedAt: date(raw.breachedAt),
  }
  const status = timerStatus(t, now, { mode, calendar })
  return {
    state: status.state,
    targetMinutes: t.targetMinutes,
    elapsedMs: status.elapsedMs,
    remainingMs: status.remainingMs,
    percent: status.percent,
    dueAt: iso(t.dueAt),
    metAt: iso(t.metAt),
    breachedAt: iso(t.breachedAt),
  }
}

/** SLA clocks as of `now` (undefined for tickets without SLA data). */
function slaView(raw: unknown, calendar: BusinessCalendar | null, now = new Date()): SlaView | undefined {
  const sla = raw as { mode?: SlaMode; firstResponse?: RawTimer; resolution?: RawTimer } | undefined
  if (!calendar || !sla?.mode || !sla.firstResponse || !sla.resolution) return undefined
  return {
    mode: sla.mode,
    firstResponse: timerView(sla.firstResponse, sla.mode, calendar, now),
    resolution: timerView(sla.resolution, sla.mode, calendar, now),
  }
}

const toCsat = (raw: unknown): Csat | undefined => {
  const c = raw as { rating?: number; comment?: string; at?: Date } | undefined
  return c?.rating ? { rating: c.rating, comment: c.comment || undefined, at: iso(c.at)! } : undefined
}

function incidentBadge(raw: unknown): TicketSummary['incident'] {
  const i = raw as IncidentDetails | undefined
  return i?.incidentType ? { incidentType: i.incidentType, incidentTypeOther: i.incidentTypeOther, tlp: i.tlp, impact: i.impact } : undefined
}

function toSummary(d: Doc, categories: Map<string, TicketCategory>, calendar: BusinessCalendar | null = null): TicketSummary {
  const requester = d.requester as TicketSummary['requester']
  const assignee = d.assignee as StaffRef | null | undefined
  return {
    id: sid(d._id),
    number: Number(d.number),
    trackingId: String(d.trackingId),
    subject: String(d.subject),
    status: d.status as TicketStatus,
    priority: d.priority as TicketPriority,
    categoryId: sid(d.categoryId),
    categoryName: categories.get(sid(d.categoryId))?.name ?? { id: '—' },
    channel: d.channel as TicketSummary['channel'],
    locale: (d.locale as TicketSummary['locale']) ?? 'id',
    requester: { name: requester.name, email: requester.email, company: requester.company || undefined },
    assignee: assignee?.id ? { id: assignee.id, name: assignee.name, email: assignee.email } : null,
    awaitingStaff: Boolean(d.awaitingStaff),
    replyCount: Number(d.replyCount ?? 0),
    lastActivityAt: iso(d.lastActivityAt)!,
    createdAt: iso(d.createdAt)!,
    sla: slaView(d.sla, calendar),
    incident: incidentBadge(d.incident),
  }
}

async function slaCalendar() {
  return calendarOf(await getSupportSettings())
}

async function categoryMap() {
  const docs = await TicketCategoryModel.find().lean<Doc[]>()
  return new Map(docs.map((d) => [sid(d._id), toCategory(d)]))
}

// ---------------------------------------------------------------------------------------------
// Categories

/** Categories, ordered. The portal uses `{ visibility: 'public', activeOnly: true }`. */
export async function listCategories({
  activeOnly = false,
  visibility,
}: { activeOnly?: boolean; visibility?: 'public' | 'restricted' } = {}): Promise<TicketCategory[]> {
  await connectDb()
  const filter: Record<string, unknown> = {}
  if (activeOnly) filter.active = true
  if (visibility) filter.visibility = visibility
  const docs = await TicketCategoryModel.find(filter).sort({ order: 1, _id: 1 }).lean<Doc[]>()
  return docs.map(toCategory)
}

/** Portal-safe category list (no agent ids). */
export async function listPortalCategories(): Promise<TicketCategory[]> {
  return (await listCategories({ activeOnly: true, visibility: 'public' })).map((c) => ({ ...c, agentIds: [] }))
}

export async function getCategory(id: string): Promise<TicketCategory | null> {
  if (!isId(id)) return null
  await connectDb()
  const doc = await TicketCategoryModel.findById(id).lean<Doc>()
  return doc ? toCategory(doc) : null
}

export async function getCategoryByKey(key: string): Promise<TicketCategory | null> {
  await connectDb()
  const doc = await TicketCategoryModel.findOne({ key }).lean<Doc>()
  return doc ? toCategory(doc) : null
}

// ---------------------------------------------------------------------------------------------
// Customer side

const customerVisible = { $or: [{ kind: 'reply' }, { kind: 'event', public: true }] }

/** A ticket as the customer sees it. Callers must have checked access (owner email or grant). */
export async function getCustomerTicket(ticketId: string): Promise<CustomerTicket | null> {
  if (!isId(ticketId)) return null
  await connectDb()
  const t = await TicketModel.findById(ticketId).lean<Doc>()
  if (!t) return null
  const [category, messages, files, settings] = await Promise.all([
    TicketCategoryModel.findById(t.categoryId).lean<Doc>(),
    TicketMessageModel.find({ ticketId: t._id, ...customerVisible }).sort({ createdAt: 1, _id: 1 }).lean<Doc[]>(),
    TicketFileModel.find({ ticketId: t._id, internal: false }).lean<Doc[]>(),
    getSupportSettings(),
  ])
  const fileMap = new Map(files.map((f) => [sid(f._id), toFile(f)]))
  const requester = t.requester as CustomerTicket['requester']
  const csat = toCsat(t.csat)
  return {
    id: sid(t._id),
    number: Number(t.number),
    trackingId: String(t.trackingId),
    subject: String(t.subject),
    status: t.status as TicketStatus,
    priority: t.priority as TicketPriority,
    category: category
      ? { id: sid(category._id), key: String(category.key), name: category.name as CustomerTicket['category']['name'] }
      : { id: sid(t.categoryId), key: 'unknown', name: { id: '—' } },
    locale: (t.locale as CustomerTicket['locale']) ?? 'id',
    requester: { name: requester.name, email: requester.email, company: requester.company || undefined },
    createdAt: iso(t.createdAt)!,
    lastActivityAt: iso(t.lastActivityAt)!,
    resolvedAt: iso(t.resolvedAt),
    closedAt: iso(t.closedAt),
    incident: (t.incident as IncidentDetails | undefined)?.incidentType ? (t.incident as IncidentDetails) : undefined,
    csat,
    canRate: settings.csatEnabled && !csat && (t.status === 'resolved' || t.status === 'closed'),
    messages: messages.map((m): CustomerMessage => {
      const full = toMessage(m, fileMap)
      return {
        id: full.id,
        kind: full.kind === 'event' ? 'event' : 'reply',
        // Customers see who answered, never staff emails or ids.
        author: { type: full.author.type, name: full.author.name },
        body: full.body,
        event: full.event,
        attachments: full.attachments.filter((a) => !a.internal).map(({ internal: _i, ...a }) => a),
        createdAt: full.createdAt,
      }
    }),
  }
}

/** Tickets requested with this (verified) email address, most recently active first. */
export async function listCustomerTickets(
  email: string,
  { status = 'all' }: { status?: 'active' | 'closed' | 'all' } = {},
): Promise<CustomerTicketSummary[]> {
  await connectDb()
  const filter: Record<string, unknown> = { 'requester.email': email.trim().toLowerCase() }
  if (status === 'active') filter.status = { $in: [...activeStatuses] }
  if (status === 'closed') filter.status = { $in: ['resolved', 'closed'] }
  const [docs, categories] = await Promise.all([
    TicketModel.find(filter).sort({ lastActivityAt: -1 }).limit(200).lean<Doc[]>(),
    categoryMap(),
  ])
  return docs.map((d) => ({
    id: sid(d._id),
    number: Number(d.number),
    trackingId: String(d.trackingId),
    subject: String(d.subject),
    status: d.status as TicketStatus,
    priority: d.priority as TicketPriority,
    createdAt: iso(d.createdAt)!,
    lastActivityAt: iso(d.lastActivityAt)!,
    categoryName: categories.get(sid(d.categoryId))?.name ?? { id: '—' },
    awaitingCustomer: d.status === 'pending',
  }))
}

/** Minimal record for access checks (signed links, "track my ticket"). */
export async function findTicketForAccess(by: { trackingId?: string; id?: string }) {
  await connectDb()
  const filter = by.id ? (isId(by.id) ? { _id: by.id } : null) : by.trackingId ? { trackingId: normalizeTrackingId(by.trackingId) } : null
  if (!filter || ('trackingId' in filter && !filter.trackingId)) return null
  const t = await TicketModel.findOne(filter, { trackingId: 1, requester: 1, accessVersion: 1, locale: 1, status: 1, subject: 1 }).lean<Doc>()
  if (!t) return null
  const requester = t.requester as { email: string; name: string }
  return {
    id: sid(t._id),
    trackingId: String(t.trackingId),
    email: requester.email,
    name: requester.name,
    accessVersion: Number(t.accessVersion ?? 1),
    locale: (t.locale as 'id' | 'en') ?? 'id',
    status: t.status as TicketStatus,
    subject: String(t.subject),
  }
}

/** File metadata for a customer download: only files not attached to internal notes. */
export async function getCustomerFile(fileId: string) {
  if (!isId(fileId)) return null
  await connectDb()
  const f = await TicketFileModel.findOne({ _id: fileId, internal: false }).lean<Doc>()
  return f ? { ...toFile(f), ticketId: sid(f.ticketId), key: String(f.key), driver: String(f.driver) } : null
}

// ---------------------------------------------------------------------------------------------
// Staff side

/** Admins (ticket:manage) see every category; other staff only categories that list them. */
export async function staffScope(staff: { id: string; role: string }): Promise<StaffScope> {
  if (can(staff.role, { ticket: ['manage'] })) return { all: true }
  if (!can(staff.role, { ticket: ['read'] })) return { all: false, categoryIds: [] }
  await connectDb()
  const docs = await TicketCategoryModel.find({ agentIds: staff.id }, { _id: 1 }).lean<Doc[]>()
  return { all: false, categoryIds: docs.map((d) => sid(d._id)) }
}

export const inScope = (scope: StaffScope, categoryId: string) => scope.all || scope.categoryIds.includes(categoryId)

const scopeFilter = (scope: StaffScope): Record<string, unknown> =>
  scope.all ? {} : { categoryId: { $in: scope.categoryIds.map(oid) } }

export type QueueFilters = {
  /** 'active' (default) = new/open/pending. */
  status?: 'active' | 'all' | TicketStatus
  priority?: TicketPriority
  categoryId?: string
  /** 'me', 'unassigned', or a staff id. */
  assignee?: string
  /** Only tickets whose last public message is from the customer. */
  awaiting?: boolean
  q?: string
  /** SLA: breached (overdue, not met) or at risk (warned, not yet overdue). */
  sla?: 'breached' | 'at_risk'
  sort?: 'activity' | 'created' | 'priority' | 'due'
}

/** Parse queue filters from URL search params (unknown values are ignored). */
export function parseQueueFilters(sp: Record<string, string | string[] | undefined>): QueueFilters {
  const one = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined))
  const status = one('status')
  const priority = one('priority')
  const sort = one('sort')
  return {
    status: status === 'all' || status === 'active' || isTicketStatus(status) ? status : 'active',
    priority: isTicketPriority(priority) ? priority : undefined,
    categoryId: isId(one('category')) ? one('category') : undefined,
    assignee: one('assignee') === 'me' || one('assignee') === 'unassigned' || isId(one('assignee')) ? one('assignee') : undefined,
    awaiting: one('awaiting') === '1' || undefined,
    q: one('q')?.trim().slice(0, 100) || undefined,
    sla: one('sla') === 'breached' || one('sla') === 'at_risk' ? (one('sla') as 'breached' | 'at_risk') : undefined,
    sort: sort === 'created' || sort === 'priority' || sort === 'due' ? sort : 'activity',
  }
}

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const timerOpen = (t: 'firstResponse' | 'resolution') => ({ [`sla.${t}.metAt`]: null })
/** Overdue and not met, on either clock. */
const breachedFilter = {
  $or: (['firstResponse', 'resolution'] as const).map((t) => ({ ...timerOpen(t), [`sla.${t}.breachedAt`]: { $ne: null } })),
}
/** Warned, not yet overdue, not met. */
const atRiskFilter = {
  $or: (['firstResponse', 'resolution'] as const).map((t) => ({
    ...timerOpen(t),
    [`sla.${t}.warnedAt`]: { $ne: null },
    [`sla.${t}.breachedAt`]: null,
  })),
}

function queueFilter(scope: StaffScope, f: QueueFilters, meId: string): Record<string, unknown> {
  const filter: Record<string, unknown> = { ...scopeFilter(scope) }
  if (f.status === 'active' || !f.status) filter.status = { $in: [...activeStatuses] }
  else if (f.status !== 'all') filter.status = f.status
  if (f.priority) filter.priority = f.priority
  if (f.categoryId) {
    if (!inScope(scope, f.categoryId)) filter.categoryId = { $in: [] }
    else filter.categoryId = oid(f.categoryId)
  }
  if (f.assignee === 'me') filter['assignee.id'] = meId
  else if (f.assignee === 'unassigned') filter['assignee.id'] = { $in: [null, ''] }
  else if (f.assignee) filter['assignee.id'] = f.assignee
  if (f.awaiting) filter.awaitingStaff = true
  const and: Record<string, unknown>[] = []
  if (f.sla === 'breached') and.push(breachedFilter)
  if (f.sla === 'at_risk') and.push(atRiskFilter)
  if (and.length) filter.$and = and
  if (f.q) {
    const q = f.q
    const number = /^#?(\d{1,9})$/.exec(q)
    const tracking = normalizeTrackingId(q)
    if (number) filter.number = Number(number[1])
    else {
      const re = new RegExp(escapeRegex(q), 'i')
      const text = [{ subject: re }, { 'requester.email': re }, { 'requester.name': re }, { 'requester.company': re }]
      // Plain words can parse as a tracking ID too ("Sari Dewi" → DF-SAR1-DEW1), so match either.
      filter.$or = tracking ? [{ trackingId: tracking }, ...text] : text
    }
  }
  return filter
}

export async function listStaffTickets(
  scope: StaffScope,
  meId: string,
  filters: QueueFilters,
  { page = 1, pageSize = 25 }: { page?: number; pageSize?: number } = {},
): Promise<{ items: TicketSummary[]; total: number; page: number; pageSize: number }> {
  await connectDb()
  const filter = queueFilter(scope, filters, meId)
  const skip = (Math.max(1, page) - 1) * pageSize
  const pipeline: PipelineStage[] = [{ $match: filter }]
  if (filters.sort === 'priority') {
    pipeline.push(
      {
        $addFields: {
          _rank: { $indexOfArray: [['critical', 'high', 'medium', 'low'], '$priority'] },
        },
      },
      { $sort: { _rank: 1, lastActivityAt: -1 } },
    )
  } else if (filters.sort === 'due') {
    // Nearest running SLA deadline first; tickets without one last.
    pipeline.push(
      { $addFields: { _due: { $min: ['$sla.firstResponse.dueAt', '$sla.resolution.dueAt'] } } },
      { $addFields: { _noDue: { $cond: [{ $ifNull: ['$_due', false] }, 0, 1] } } },
      { $sort: { _noDue: 1, _due: 1, lastActivityAt: -1 } },
    )
  } else pipeline.push({ $sort: filters.sort === 'created' ? { createdAt: -1 } : { lastActivityAt: -1 } })
  pipeline.push({ $skip: skip }, { $limit: pageSize })
  const [docs, total, categories, calendar] = await Promise.all([
    TicketModel.aggregate<Doc>(pipeline),
    TicketModel.countDocuments(filter),
    categoryMap(),
    slaCalendar(),
  ])
  return { items: docs.map((d) => toSummary(d, categories, calendar)), total, page, pageSize }
}

/** Counters for queue tabs and the dashboard, within scope. */
export async function ticketCounts(scope: StaffScope, meId: string) {
  await connectDb()
  const base = scopeFilter(scope)
  const active = { ...base, status: { $in: [...activeStatuses] } }
  const [byStatus, mine, unassigned, awaiting, breached, atRisk] = await Promise.all([
    TicketModel.aggregate<{ _id: TicketStatus; n: number }>([{ $match: base }, { $group: { _id: '$status', n: { $sum: 1 } } }]),
    TicketModel.countDocuments({ ...active, 'assignee.id': meId }),
    TicketModel.countDocuments({ ...active, 'assignee.id': { $in: [null, ''] } }),
    TicketModel.countDocuments({ ...active, awaitingStaff: true }),
    TicketModel.countDocuments({ ...active, ...breachedFilter }),
    TicketModel.countDocuments({ ...active, ...atRiskFilter }),
  ])
  const status = Object.fromEntries(byStatus.map((r) => [r._id, r.n])) as Partial<Record<TicketStatus, number>>
  return {
    status,
    active: (status.new ?? 0) + (status.open ?? 0) + (status.pending ?? 0),
    mine,
    unassigned,
    awaiting,
    breached,
    atRisk,
  }
}

/** Full ticket for staff, or null when it doesn't exist or is outside the scope. */
export async function getStaffTicket(scope: StaffScope, id: string): Promise<StaffTicket | null> {
  if (!isId(id)) return null
  await connectDb()
  const t = await TicketModel.findById(id).lean<Doc>()
  if (!t || !inScope(scope, sid(t.categoryId))) return null
  const [messages, files, categories, calendar] = await Promise.all([
    TicketMessageModel.find({ ticketId: t._id }).sort({ createdAt: 1, _id: 1 }).lean<Doc[]>(),
    TicketFileModel.find({ ticketId: t._id }).lean<Doc[]>(),
    categoryMap(),
    slaCalendar(),
  ])
  const fileMap = new Map(files.map((f) => [sid(f._id), toFile(f)]))
  const requester = t.requester as StaffTicket['requester']
  return {
    ...toSummary(t, categories, calendar),
    incidentDetails: (t.incident as IncidentDetails | undefined)?.incidentType ? (t.incident as IncidentDetails) : undefined,
    csat: toCsat(t.csat),
    requester: {
      name: requester.name,
      email: requester.email,
      company: requester.company || undefined,
      phone: requester.phone || undefined,
      customerId: requester.customerId || undefined,
    },
    tags: (t.tags as string[]) ?? [],
    firstResponseAt: iso(t.firstResponseAt),
    lastStaffReplyAt: iso(t.lastStaffReplyAt),
    lastCustomerActivityAt: iso(t.lastCustomerActivityAt),
    resolvedAt: iso(t.resolvedAt),
    closedAt: iso(t.closedAt),
    messages: messages.map((m) => toMessage(m, fileMap)),
  }
}

/** Other tickets from the same requester (within scope). */
export async function requesterTickets(scope: StaffScope, email: string, excludeId?: string) {
  await connectDb()
  const filter: Record<string, unknown> = { ...scopeFilter(scope), 'requester.email': email.toLowerCase() }
  if (excludeId && isId(excludeId)) filter._id = { $ne: oid(excludeId) }
  const [docs, categories] = await Promise.all([
    TicketModel.find(filter).sort({ createdAt: -1 }).limit(10).lean<Doc[]>(),
    categoryMap(),
  ])
  return docs.map((d) => toSummary(d, categories))
}

/** File metadata for a staff download (internal files included), or null outside the scope. */
export async function getStaffFile(scope: StaffScope, fileId: string) {
  if (!isId(fileId)) return null
  await connectDb()
  const f = await TicketFileModel.findById(fileId).lean<Doc>()
  if (!f) return null
  const t = await TicketModel.findById(f.ticketId, { categoryId: 1 }).lean<Doc>()
  if (!t || !inScope(scope, sid(t.categoryId))) return null
  return { ...toFile(f), ticketId: sid(f.ticketId), key: String(f.key), driver: String(f.driver), sha256: String(f.sha256) }
}

// ---------------------------------------------------------------------------------------------
// Staff directory (Better Auth's staff_users)

export type StaffMember = StaffRef & { role: string; banned: boolean }

export async function listStaffMembers(): Promise<StaffMember[]> {
  await connectDb()
  const rows = await mongoose.connection
    .db!.collection('staff_users')
    .find({}, { projection: { name: 1, email: 1, role: 1, banned: 1 } })
    .sort({ name: 1 })
    .toArray()
  return rows.map((r) => ({
    id: String(r._id),
    name: String(r.name ?? r.email),
    email: String(r.email),
    role: String(r.role ?? 'editor'),
    banned: Boolean(r.banned),
  }))
}

/** Staff who can work tickets in a category: admins always, agents when listed on the category. */
export async function assignableStaff(categoryId?: string): Promise<StaffMember[]> {
  const [members, category] = await Promise.all([listStaffMembers(), categoryId ? getCategory(categoryId) : null])
  return members.filter((m) => {
    if (m.banned || !can(m.role, { ticket: ['read'] })) return false
    if (can(m.role, { ticket: ['manage'] })) return true
    return category ? category.agentIds.includes(m.id) : true
  })
}

// ---------------------------------------------------------------------------------------------
// Canned responses & saved views

export async function listCannedResponses({ activeOnly = false, categoryId }: { activeOnly?: boolean; categoryId?: string } = {}): Promise<CannedResponse[]> {
  await connectDb()
  const filter: Record<string, unknown> = {}
  if (activeOnly) filter.active = true
  if (categoryId) filter.$or = [{ categoryIds: { $size: 0 } }, { categoryIds: categoryId }]
  const docs = await CannedResponseModel.find(filter).sort({ order: 1, title: 1 }).lean<Doc[]>()
  return docs.map((d) => ({
    id: sid(d._id),
    title: String(d.title),
    body: d.body as CannedResponse['body'],
    categoryIds: (d.categoryIds as string[]) ?? [],
    active: d.active !== false,
    order: Number(d.order ?? 0),
  }))
}

export async function getCannedResponse(id: string): Promise<CannedResponse | null> {
  if (!isId(id)) return null
  return (await listCannedResponses()).find((c) => c.id === id) ?? null
}

/** The user's own views plus views shared by others. */
export async function listTicketViews(ownerId: string): Promise<TicketView[]> {
  await connectDb()
  const docs = await TicketViewModel.find({ $or: [{ ownerId }, { shared: true }] }).sort({ createdAt: 1 }).lean<Doc[]>()
  return docs.map((d) => ({
    id: sid(d._id),
    ownerId: String(d.ownerId),
    name: String(d.name),
    query: String(d.query ?? ''),
    shared: Boolean(d.shared),
  }))
}
