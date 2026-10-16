import { createHash } from 'node:crypto'
import { can } from '@df18/auth/permissions'
import { connectDb, getSettings } from '@df18/db'
import {
  CannedResponseModel,
  CounterModel,
  TicketCategoryModel,
  TicketFileModel,
  TicketMessageModel,
  TicketModel,
  TicketViewModel,
} from '@df18/db/models'
import { deliverEmail, queueEmail } from '@df18/email'
import * as mail from '@df18/email/templates/ticket'
import { sanitizeFilename } from '@df18/storage'
import { buildPrivateKey, getPrivateStorage } from '@df18/storage/private'
import mongoose from 'mongoose'
import { nanoid } from 'nanoid'
import { inspectAttachment } from './attachments'
import { scanBuffer } from './clamav'
import {
  MAX_ATTACHMENTS_PER_MESSAGE,
  MAX_ATTACHMENTS_TOTAL_BYTES,
  type AttachmentErrorCode,
} from './limits'
import {
  AUTO_CLOSE_RESOLVED_DAYS,
  canCustomerReopen,
  canCustomerReply,
  customerPriorities,
  DEFAULT_STATUS_AFTER_STAFF_REPLY,
  isTicketPriority,
  isTicketStatus,
  MAX_MESSAGE_LENGTH,
  MAX_SUBJECT_LENGTH,
  priorityLabel,
  statusAfterCustomerReply,
  statusLabel,
  statusPatch,
  type Locale,
  type TicketPriority,
  type TicketStatus,
} from './model'
import {
  impactLabels,
  incidentSubject,
  incidentTypeText,
  reportTypeLabels,
  tlpCode,
  toIncidentDetails,
  type IncidentDetails,
} from './incident'
import { incidentReportSchema } from './incident-schema'
import { assignableStaff, findTicketForAccess, getCategory, getCategoryByKey, inScope, isId, listStaffMembers } from './queries'
import { calendarOf, getSupportSettings } from './settings'
import {
  formatDuration,
  slaAfterFirstResponse,
  slaAfterStatus,
  slaMode,
  slaRetarget,
  startTicketSla,
  type BusinessCalendar,
  type SlaMode,
  type SlaTargets,
  type SlaTimer,
  type TicketSla,
} from './sla'
import {
  cannedInputSchema,
  categoryInputSchema,
  csatInputSchema,
  viewInputSchema,
  type CannedInput,
  type CategoryInput,
  type ViewInput,
} from './schemas'
import { accessParam, accessToken, generateTrackingId, parseAccessParam, verifyAccessToken } from './tracking'
import type { StaffScope, TicketCategory, TicketChannel, TicketEventType, UploadedFile } from './types'

/**
 * Write side of ticketing: every state change goes through here so the portal, the admin and the
 * worker apply the same rules, events and notifications. Functions return the ids of queued emails;
 * callers deliver them after responding (`deliverEmails`), and the outbox job retries failures.
 */

export type TicketErrorCode =
  | 'not_found'
  | 'forbidden'
  | 'closed'
  | 'invalid_category'
  | 'invalid_assignee'
  | 'validation'
  | 'in_use'
  | AttachmentErrorCode

export class TicketError extends Error {
  constructor(
    readonly code: TicketErrorCode,
    readonly detail?: string,
    /** Offending attachment, when the error is about a file. */
    readonly file?: string,
  ) {
    super(detail ? `${code}: ${detail}` : code)
    this.name = 'TicketError'
  }
}

export type StaffActor = { id: string; name: string; email: string; role: string }

type Doc = Record<string, unknown> & { _id: mongoose.Types.ObjectId }

const sid = (v: unknown) => String(v)
const trim = (u: string) => u.replace(/\/+$/, '')
const webUrl = () => trim(process.env.WEB_URL ?? 'http://df18.localhost:3000')
const adminUrl = () => trim(process.env.ADMIN_URL ?? 'http://admin.df18.localhost:3001')

function accessSecret(): string {
  const secret = process.env.CUSTOMER_AUTH_SECRET
  if (!secret || secret.length < 32) throw new Error('CUSTOMER_AUTH_SECRET must be set (at least 32 characters)')
  return secret
}

/** Signed link that opens the ticket in the portal (guests and customers). */
export function customerAccessUrl(t: { id: string; trackingId: string; accessVersion: number; locale: Locale }) {
  const token = accessToken(accessSecret(), t.id, t.accessVersion)
  return `${webUrl()}${t.locale === 'en' ? '/en' : ''}/support/access?t=${accessParam(t.trackingId, token)}`
}

export const adminTicketUrl = (id: string) => `${adminUrl()}/tickets/${id}`

/** Access link that lands on the satisfaction form of the ticket page. */
const rateUrl = (t: { id: string; trackingId: string; accessVersion: number; locale: Locale }) => `${customerAccessUrl(t)}#csat`

/** Send queued emails now (call after the response, e.g. in `after()`); failures stay queued. */
export async function deliverEmails(ids: string[]) {
  for (const id of ids) await deliverEmail(id)
}

// ---------------------------------------------------------------------------------------------
// Attachments

type PreparedFile = { name: string; mime: string; ext: string; bytes: Buffer; sha256: string; scan: 'clean' | 'skipped' }

const cleanName = (name: string) =>
  name
    .normalize('NFC')
    .replace(/\p{Cc}/gu, '')
    .trim()
    .slice(0, 200) || 'file'

/** Validate every file (type from bytes, size, optional virus scan) before anything is stored. */
async function prepareFiles(files: UploadedFile[] = []): Promise<PreparedFile[]> {
  const real = files.filter((f) => f.bytes.length > 0 || f.name)
  if (real.length > MAX_ATTACHMENTS_PER_MESSAGE) throw new TicketError('too_many')
  if (real.reduce((n, f) => n + f.bytes.length, 0) > MAX_ATTACHMENTS_TOTAL_BYTES) throw new TicketError('total_too_large')
  const prepared: PreparedFile[] = []
  for (const file of real) {
    const name = cleanName(file.name)
    const inspected = await inspectAttachment(file.bytes, name)
    if (!inspected.ok) throw new TicketError(inspected.code, inspected.detail, name)
    const scan = await scanBuffer(file.bytes)
    if (scan.status === 'infected') throw new TicketError('infected', scan.signature, name)
    if (scan.status === 'error') {
      console.error('[ticketing] virus scan failed', scan.error)
      throw new TicketError('scan_unavailable', undefined, name)
    }
    prepared.push({
      name,
      mime: inspected.mime,
      ext: inspected.ext,
      bytes: file.bytes,
      sha256: createHash('sha256').update(file.bytes).digest('hex'),
      scan: scan.status === 'clean' ? 'clean' : 'skipped',
    })
  }
  return prepared
}

async function storeFiles(
  prepared: PreparedFile[],
  ctx: {
    ticketId: mongoose.Types.ObjectId
    messageId: mongoose.Types.ObjectId
    internal: boolean
    uploadedBy: { type: 'customer' | 'staff'; id?: string; email?: string }
  },
): Promise<mongoose.Types.ObjectId[]> {
  if (!prepared.length) return []
  const storage = getPrivateStorage()
  const stored: string[] = []
  try {
    const docs = []
    for (const f of prepared) {
      const key = buildPrivateKey('tickets', sanitizeFilename(f.name, f.ext), nanoid(12))
      await storage.put(key, f.bytes, f.mime)
      stored.push(key)
      docs.push({
        _id: new mongoose.Types.ObjectId(),
        ticketId: ctx.ticketId,
        messageId: ctx.messageId,
        internal: ctx.internal,
        key,
        driver: storage.name,
        filename: f.name,
        mime: f.mime,
        size: f.bytes.length,
        sha256: f.sha256,
        scan: f.scan,
        uploadedBy: ctx.uploadedBy,
      })
    }
    await TicketFileModel.insertMany(docs)
    return docs.map((d) => d._id)
  } catch (error) {
    await Promise.all(stored.map((key) => storage.delete(key).catch(() => undefined)))
    throw error
  }
}

// ---------------------------------------------------------------------------------------------
// Helpers

async function nextTicketNumber(): Promise<number> {
  const doc = await CounterModel.findOneAndUpdate(
    { _id: 'ticket' },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after', lean: true },
  )
  return 1000 + Number(doc?.seq ?? 1)
}

async function addEvent(
  ticketId: mongoose.Types.ObjectId,
  type: TicketEventType,
  author: { type: 'customer' | 'staff' | 'system'; id?: string; name?: string; email?: string },
  { from, to, isPublic }: { from?: string; to?: string; isPublic: boolean },
) {
  await TicketMessageModel.create({ ticketId, kind: 'event', public: isPublic, author, event: { type, from, to } })
}

const localized = (name: { id: string; en?: string }, locale: Locale) => (locale === 'en' && name.en ? name.en : name.id)

/** Who hears about new tickets / customer replies in a category. */
async function staffRecipients(category: TicketCategory | null): Promise<string[]> {
  const agents = category?.agentIds.length
    ? (await listStaffMembers()).filter((m) => !m.banned && category.agentIds.includes(m.id)).map((m) => m.email)
    : []
  const emails = [...new Set([...agents, ...(category?.notifyEmails ?? [])])]
  if (emails.length) return emails
  const settings = await getSettings().catch(() => null)
  const fromSettings = settings?.notifications?.ticketRecipients?.length
    ? settings.notifications.ticketRecipients
    : settings?.notifications?.inquiryRecipients
  if (fromSettings?.length) return fromSettings
  return (process.env.INQUIRY_NOTIFY_TO ?? 'info@df18.co.id').split(',').map((s) => s.trim())
}

const excerpt = (s: string, n = 4000) => (s.length > n ? `${s.slice(0, n)}…` : s)

async function loadTicket(ticketId: string): Promise<Doc> {
  if (!isId(ticketId)) throw new TicketError('not_found')
  await connectDb()
  const t = await TicketModel.findById(ticketId).lean<Doc>()
  if (!t) throw new TicketError('not_found')
  return t
}

// ---------------------------------------------------------------------------------------------
// SLA

type SlaEnv = {
  targets: SlaTargets
  criticalAlwaysOn: boolean
  ctx: { calendar: BusinessCalendar; warnPercent: number }
  csatEnabled: boolean
  escalationEmails: string[]
}

async function slaEnv(): Promise<SlaEnv> {
  const s = await getSupportSettings()
  return {
    targets: s.targets,
    criticalAlwaysOn: s.criticalAlwaysOn,
    ctx: { calendar: calendarOf(s), warnPercent: s.warnPercent },
    csatEnabled: s.csatEnabled,
    escalationEmails: s.escalationEmails,
  }
}

const asDate = (v: unknown) => (v ? new Date(v as string) : null)

function readTimer(raw: Record<string, unknown>): SlaTimer {
  return {
    targetMinutes: Number(raw.targetMinutes ?? 0),
    elapsedMs: Number(raw.elapsedMs ?? 0),
    runningSince: asDate(raw.runningSince),
    dueAt: asDate(raw.dueAt),
    warnAt: asDate(raw.warnAt),
    metAt: asDate(raw.metAt),
    warnedAt: asDate(raw.warnedAt),
    breachedAt: asDate(raw.breachedAt),
  }
}

/** Stored SLA (null for tickets created before SLA tracking). */
function readSla(raw: unknown): TicketSla | null {
  const r = raw as { mode?: SlaMode; firstResponse?: Record<string, unknown>; resolution?: Record<string, unknown> } | undefined
  if (!r?.mode || !r.firstResponse || !r.resolution) return null
  return { mode: r.mode, firstResponse: readTimer(r.firstResponse), resolution: readTimer(r.resolution) }
}

/** Next SLA state for a change; `{}` when the ticket has no SLA data. */
function slaSet(
  raw: unknown,
  env: SlaEnv,
  now: Date,
  ops: {
    retarget?: { priority: TicketPriority; calendar: SlaMode }
    firstResponse?: boolean
    status?: { from: TicketStatus; to: TicketStatus }
  },
): { sla?: TicketSla } {
  let sla = readSla(raw)
  if (!sla) return {}
  if (ops.retarget)
    sla = slaRetarget(sla, ops.retarget.priority, slaMode(ops.retarget.priority, ops.retarget.calendar, env.criticalAlwaysOn), env.targets, now, env.ctx)
  if (ops.firstResponse) sla = slaAfterFirstResponse(sla, now, env.ctx)
  if (ops.status) sla = slaAfterStatus(sla, ops.status.from, ops.status.to, now, env.ctx)
  return { sla }
}

const wibFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})
const formatWib = (d: Date) => wibFormat.format(d)

/** Pick the next agent of a round-robin category (agents in the category's order). */
async function nextRoundRobin(category: TicketCategory) {
  const candidates = (await assignableStaff(category.id))
    .filter((m) => category.agentIds.includes(m.id))
    .sort((a, b) => category.agentIds.indexOf(a.id) - category.agentIds.indexOf(b.id))
  if (!candidates.length) return null
  const doc = await CounterModel.findOneAndUpdate(
    { _id: `rr:${category.id}` },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after', lean: true },
  )
  const member = candidates[(Number(doc?.seq ?? 1) - 1) % candidates.length]!
  return { id: member.id, name: member.name, email: member.email }
}

const ticketRef = (t: Doc) => {
  const requester = t.requester as { name: string; email: string; company?: string }
  return {
    id: sid(t._id),
    number: Number(t.number),
    trackingId: String(t.trackingId),
    subject: String(t.subject),
    locale: (t.locale as Locale) ?? 'id',
    accessVersion: Number(t.accessVersion ?? 1),
    requester,
    status: t.status as TicketStatus,
    priority: t.priority as TicketPriority,
    categoryId: sid(t.categoryId),
    assignee: (t.assignee as { id: string; name: string; email: string } | null) ?? null,
  }
}

function staffEmailData(t: ReturnType<typeof ticketRef>, category: TicketCategory | null) {
  return {
    number: t.number,
    trackingId: t.trackingId,
    subject: t.subject,
    categoryName: category ? category.name.id : '—',
    priorityText: priorityLabel(t.priority, 'id'),
    requester: `${t.requester.name} <${t.requester.email}>${t.requester.company ? ` · ${t.requester.company}` : ''}`,
    url: adminTicketUrl(t.id),
  }
}

function validateText(subject: string | undefined, body: string) {
  if (subject !== undefined && (subject.trim().length < 3 || subject.length > MAX_SUBJECT_LENGTH))
    throw new TicketError('validation', 'subject')
  if (!body.trim() || body.length > MAX_MESSAGE_LENGTH) throw new TicketError('validation', 'body')
}

// ---------------------------------------------------------------------------------------------
// Opening tickets

export type OpenTicketInput = {
  categoryId: string
  subject: string
  body: string
  priority?: TicketPriority
  locale: Locale
  channel: TicketChannel
  requester: { name: string; email: string; company?: string; phone?: string; customerId?: string }
  files?: UploadedFile[]
  /** Staff opening a ticket on a customer's behalf. */
  staff?: StaffActor
  /** Restricted categories are only allowed for staff and dedicated forms (CSIRT). */
  allowRestricted?: boolean
  /** CSIRT incident details (structured report). */
  incident?: IncidentDetails
}

export async function openTicket(input: OpenTicketInput) {
  validateText(input.subject, input.body)
  const email = input.requester.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || input.requester.name.trim().length < 2)
    throw new TicketError('validation', 'requester')
  await connectDb()
  const category = await getCategory(input.categoryId)
  if (!category || !category.active) throw new TicketError('invalid_category')
  if (category.visibility === 'restricted' && !input.allowRestricted && !input.staff) throw new TicketError('invalid_category')

  // Customers pick up to "high"; staff and CSIRT incident reports (impact) may set any priority.
  const priority: TicketPriority = isTicketPriority(input.priority)
    ? input.staff || input.channel === 'csirt' || (customerPriorities as readonly string[]).includes(input.priority)
      ? input.priority
      : 'high'
    : category.defaultPriority

  const prepared = await prepareFiles(input.files)
  const now = new Date()
  const ticketId = new mongoose.Types.ObjectId()
  const messageId = new mongoose.Types.ObjectId()
  const byStaff = Boolean(input.staff)
  const attachmentIds = await storeFiles(prepared, {
    ticketId,
    messageId,
    internal: false,
    uploadedBy: byStaff ? { type: 'staff', id: input.staff!.id, email: input.staff!.email } : { type: 'customer', id: input.requester.customerId, email },
  })

  const env = await slaEnv()
  let sla = startTicketSla(priority, slaMode(priority, category.calendar, env.criticalAlwaysOn), env.targets, now, env.ctx)
  // A ticket opened by staff already carries the staff's first message.
  if (byStaff) sla = slaAfterFirstResponse(sla, now, env.ctx)
  const assignee = !byStaff && category.autoAssign ? await nextRoundRobin(category) : null

  const number = await nextTicketNumber()
  let trackingId = ''
  for (let attempt = 0; ; attempt++) {
    trackingId = generateTrackingId()
    try {
      await TicketModel.create({
        _id: ticketId,
        number,
        trackingId,
        subject: input.subject.trim(),
        categoryId: new mongoose.Types.ObjectId(category.id),
        status: 'new',
        priority,
        channel: input.channel,
        locale: input.locale,
        requester: {
          name: input.requester.name.trim(),
          email,
          company: input.requester.company?.trim() || undefined,
          phone: input.requester.phone?.trim() || undefined,
          customerId: input.requester.customerId,
        },
        assignee,
        awaitingStaff: !byStaff,
        lastActivityAt: now,
        lastCustomerActivityAt: byStaff ? undefined : now,
        firstResponseAt: byStaff ? now : undefined,
        incident: input.incident,
        sla,
      })
      break
    } catch (error) {
      const dup = (error as { code?: number; keyPattern?: Record<string, unknown> }).code === 11000
      if (dup && (error as { keyPattern?: Record<string, unknown> }).keyPattern?.trackingId && attempt < 5) continue
      throw error
    }
  }
  await TicketMessageModel.create({
    _id: messageId,
    ticketId,
    kind: 'reply',
    public: true,
    author: byStaff
      ? { type: 'staff', id: input.staff!.id, name: input.staff!.name, email: input.staff!.email }
      : { type: 'customer', id: input.requester.customerId, name: input.requester.name.trim(), email },
    body: input.body.trim(),
    attachmentIds,
  })
  if (assignee) await addEvent(ticketId, 'assignee', { type: 'system', name: 'Penugasan otomatis' }, { to: assignee.name, isPublic: false })

  const t = ticketRef((await TicketModel.findById(ticketId).lean<Doc>())!)
  const url = customerAccessUrl(t)
  const emailIds: string[] = []
  const incident = input.incident
  const incidentRows = (locale: Locale) =>
    incident
      ? {
          incidentType: incidentTypeText(incident, locale),
          impact: impactLabels[incident.impact][locale].split(' — ')[0]!,
          tlp: tlpCode(incident.tlp),
          occurred: `${incident.occurredLocal.replace('T', ' ')} ${incident.timezone}`,
          organization: t.requester.company ?? '—',
        }
      : null
  const reporterRows = incidentRows(t.locale)
  emailIds.push(
    await queueEmail({
      to: [email],
      subject: reporterRows ? mail.incidentReceivedSubject(t) : mail.ticketCreatedSubject(t),
      element: reporterRows
        ? mail.IncidentReceived({
            locale: t.locale,
            name: t.requester.name,
            trackingId: t.trackingId,
            subject: t.subject,
            url,
            urgent: priority === 'high' || priority === 'critical',
            ...reporterRows,
          })
        : mail.TicketCreated({
            locale: t.locale,
            name: t.requester.name,
            trackingId: t.trackingId,
            subject: t.subject,
            url,
            categoryName: localized(category.name, t.locale),
            message: excerpt(input.body.trim()),
          }),
      ref: { kind: 'ticket', id: t.id },
    }),
  )
  if (!byStaff) {
    const staffRows = incidentRows('id')
    emailIds.push(
      await queueEmail({
        to: await staffRecipients(category),
        subject: staffRows ? mail.staffIncidentSubject({ ...t, tlp: staffRows.tlp }) : mail.staffTicketSubject('new', t),
        element: staffRows
          ? mail.StaffNewIncident({
              ...staffEmailData(t, category),
              ...staffRows,
              reportType: reportTypeLabels[incident!.reportType].id,
              message: excerpt(input.body.trim()),
            })
          : mail.StaffNewTicket({ ...staffEmailData(t, category), message: excerpt(input.body.trim()) }),
        ref: { kind: 'ticket', id: t.id },
      }),
    )
  }
  if (assignee) {
    emailIds.push(
      await queueEmail({
        to: [assignee.email],
        subject: mail.staffTicketSubject('assigned', t),
        element: mail.StaffAssigned({ ...staffEmailData(t, category), by: 'Penugasan otomatis (round-robin)' }),
        ref: { kind: 'ticket', id: t.id },
      }),
    )
  }
  return { id: t.id, number: t.number, trackingId: t.trackingId, accessUrl: url, emailIds }
}

/**
 * DF18-CSIRT incident report from the public form. An update to an earlier report by the same
 * reporter is added to that ticket (when it can still take replies); everything else opens a ticket
 * in the restricted CSIRT category with the impact as priority.
 */
export async function submitIncidentReport(
  input: unknown,
  { locale, files, categoryKey = 'csirt-incident' }: { locale: Locale; files?: UploadedFile[]; categoryKey?: string },
) {
  const report = incidentReportSchema.parse(input)
  const details = toIncidentDetails(report)
  const reporter = { name: report.name, email: report.email }
  if (report.reportType === 'update' && report.relatedTrackingId) {
    const related = await findTicketForAccess({ trackingId: report.relatedTrackingId })
    if (related && related.email === report.email.trim().toLowerCase()) {
      const en = locale === 'en'
      const summary = [
        en ? 'Incident report update (submitted through the public form)' : 'Pembaruan laporan insiden (dikirim melalui formulir publik)',
        `${en ? 'Incident type' : 'Tipe insiden'}: ${incidentTypeText(details, locale)}`,
        `${en ? 'Impact' : 'Dampak'}: ${impactLabels[details.impact][locale]}`,
        `${en ? 'Still ongoing' : 'Masih berlangsung'}: ${details.ongoing}`,
        tlpCode(details.tlp),
        details.affectedAssets ? `${en ? 'Affected assets' : 'Aset terdampak'}: ${details.affectedAssets}` : '',
        details.actionsTaken ? `${en ? 'Actions taken' : 'Tindakan yang sudah diambil'}: ${details.actionsTaken}` : '',
        '',
        report.description,
      ]
        .filter((l, i, all) => l || all[i - 1])
        .join('\n')
      try {
        const res = await addCustomerReply(related.id, reporter, { body: summary.slice(0, MAX_MESSAGE_LENGTH), files })
        return {
          kind: 'update' as const,
          id: related.id,
          trackingId: related.trackingId,
          accessUrl: customerAccessUrl({ id: related.id, trackingId: related.trackingId, accessVersion: related.accessVersion, locale: related.locale }),
          emailIds: res.emailIds,
        }
      } catch (error) {
        // A ticket closed too long ago takes no replies: open a new report instead.
        if (!(error instanceof TicketError && error.code === 'closed')) throw error
      }
    }
  }
  const category = await getCategoryByKey(categoryKey)
  if (!category) throw new TicketError('invalid_category')
  const ticket = await openTicket({
    categoryId: category.id,
    subject: incidentSubject(report, locale),
    body: report.description,
    priority: report.impact,
    locale,
    channel: 'csirt',
    allowRestricted: true,
    requester: { ...reporter, company: report.organization, phone: report.phone },
    files,
    incident: details,
  })
  return { kind: 'new' as const, ...ticket }
}

// ---------------------------------------------------------------------------------------------
// Customer actions (callers have verified access: owner email or a signed grant)

type CustomerAuthor = { name: string; email: string; customerId?: string }

export async function addCustomerReply(ticketId: string, author: CustomerAuthor, { body, files }: { body: string; files?: UploadedFile[] }) {
  validateText(undefined, body)
  const doc = await loadTicket(ticketId)
  const t = ticketRef(doc)
  if (!canCustomerReply({ status: t.status, closedAt: doc.closedAt as Date | undefined })) throw new TicketError('closed')
  const prepared = await prepareFiles(files)
  const messageId = new mongoose.Types.ObjectId()
  const attachmentIds = await storeFiles(prepared, {
    ticketId: doc._id,
    messageId,
    internal: false,
    uploadedBy: { type: 'customer', id: author.customerId, email: author.email },
  })
  const who = { type: 'customer' as const, id: author.customerId, name: author.name, email: author.email.toLowerCase() }
  await TicketMessageModel.create({ _id: messageId, ticketId: doc._id, kind: 'reply', public: true, author: who, body: body.trim(), attachmentIds })

  const now = new Date()
  const next = statusAfterCustomerReply(t.status)
  const reopened = t.status === 'resolved' || t.status === 'closed'
  await TicketModel.updateOne(
    { _id: doc._id },
    {
      $set: {
        ...statusPatch(t.status, next, now),
        ...slaSet(doc.sla, await slaEnv(), now, { status: { from: t.status, to: next } }),
        awaitingStaff: true,
        lastActivityAt: now,
        lastCustomerActivityAt: now,
      },
      $inc: { replyCount: 1 },
    },
  )
  if (next !== t.status)
    await addEvent(doc._id, reopened ? 'reopened' : 'status', who, { from: t.status, to: next, isPublic: true })

  const category = await getCategory(t.categoryId)
  const to = t.assignee?.email ? [t.assignee.email] : await staffRecipients(category)
  const emailId = await queueEmail({
    to,
    subject: mail.staffTicketSubject('reply', t),
    element: mail.StaffCustomerReply({ ...staffEmailData(t, category), message: excerpt(body.trim()), reopened }),
    ref: { kind: 'ticket', id: t.id },
  })
  return { status: next, emailIds: [emailId] }
}

export async function closeByCustomer(ticketId: string, author: CustomerAuthor) {
  const doc = await loadTicket(ticketId)
  const t = ticketRef(doc)
  if (t.status === 'closed') return { status: t.status, emailIds: [] }
  const now = new Date()
  await TicketModel.updateOne(
    { _id: doc._id },
    {
      $set: {
        ...statusPatch(t.status, 'closed', now),
        ...slaSet(doc.sla, await slaEnv(), now, { status: { from: t.status, to: 'closed' } }),
        awaitingStaff: false,
        lastActivityAt: now,
      },
    },
  )
  await addEvent(doc._id, 'closed_by_customer', { type: 'customer', id: author.customerId, name: author.name, email: author.email }, { from: t.status, to: 'closed', isPublic: true })
  return { status: 'closed' as TicketStatus, emailIds: [] as string[] }
}

export async function reopenByCustomer(ticketId: string, author: CustomerAuthor) {
  const doc = await loadTicket(ticketId)
  const t = ticketRef(doc)
  if (!canCustomerReopen({ status: t.status, closedAt: doc.closedAt as Date | undefined })) throw new TicketError('closed')
  const now = new Date()
  const who = { type: 'customer' as const, id: author.customerId, name: author.name, email: author.email }
  await TicketModel.updateOne(
    { _id: doc._id },
    {
      $set: {
        ...statusPatch(t.status, 'open', now),
        ...slaSet(doc.sla, await slaEnv(), now, { status: { from: t.status, to: 'open' } }),
        awaitingStaff: true,
        lastActivityAt: now,
        lastCustomerActivityAt: now,
      },
    },
  )
  await addEvent(doc._id, 'reopened', who, { from: t.status, to: 'open', isPublic: true })
  const category = await getCategory(t.categoryId)
  const emailId = await queueEmail({
    to: t.assignee?.email ? [t.assignee.email] : await staffRecipients(category),
    subject: mail.staffTicketSubject('reply', t),
    element: mail.StaffCustomerReply({
      ...staffEmailData(t, category),
      message: t.locale === 'en' ? '(The customer reopened the ticket.)' : '(Pelanggan membuka kembali tiket.)',
      reopened: true,
    }),
    ref: { kind: 'ticket', id: t.id },
  })
  return { status: 'open' as TicketStatus, emailIds: [emailId] }
}

/** Resolve a signed `?t=` access parameter to a ticket (null when invalid or revoked). */
export async function verifyAccessParam(param: unknown) {
  const parsed = parseAccessParam(param)
  if (!parsed) return null
  const t = await findTicketForAccess({ trackingId: parsed.trackingId })
  if (!t || !verifyAccessToken(accessSecret(), t.id, t.accessVersion, parsed.token)) return null
  return { ticketId: t.id, trackingId: t.trackingId, locale: t.locale }
}

/**
 * "Track my ticket": email a fresh access link when tracking ID + email match. Callers always show
 * the same neutral message, so the form can't be used to probe which tickets exist.
 */
export async function requestAccessLink(trackingId: string, email: string): Promise<string[]> {
  const t = await findTicketForAccess({ trackingId })
  if (!t || t.email !== email.trim().toLowerCase()) return []
  const url = customerAccessUrl({ id: t.id, trackingId: t.trackingId, accessVersion: t.accessVersion, locale: t.locale })
  return [
    await queueEmail({
      to: [t.email],
      subject: mail.ticketAccessSubject({ locale: t.locale, trackingId: t.trackingId }),
      element: mail.TicketAccessLink({ locale: t.locale, name: t.name, trackingId: t.trackingId, subject: t.subject, url }),
      ref: { kind: 'ticket-access', id: t.id },
    }),
  ]
}

// ---------------------------------------------------------------------------------------------
// Staff actions

async function loadInScope(scope: StaffScope, ticketId: string) {
  const doc = await loadTicket(ticketId)
  if (!inScope(scope, sid(doc.categoryId))) throw new TicketError('not_found')
  return doc
}

const staffAuthor = (s: StaffActor) => ({ type: 'staff' as const, id: s.id, name: s.name, email: s.email })

/** Reply to the customer (`internal: false`) or add an internal note (`internal: true`). */
export async function addStaffMessage(
  ticketId: string,
  staff: StaffActor,
  scope: StaffScope,
  { body, files, internal, nextStatus }: { body: string; files?: UploadedFile[]; internal: boolean; nextStatus?: TicketStatus },
) {
  validateText(undefined, body)
  const doc = await loadInScope(scope, ticketId)
  const t = ticketRef(doc)
  const prepared = await prepareFiles(files)
  const messageId = new mongoose.Types.ObjectId()
  const attachmentIds = await storeFiles(prepared, {
    ticketId: doc._id,
    messageId,
    internal,
    uploadedBy: { type: 'staff', id: staff.id, email: staff.email },
  })
  await TicketMessageModel.create({
    _id: messageId,
    ticketId: doc._id,
    kind: internal ? 'note' : 'reply',
    public: !internal,
    author: staffAuthor(staff),
    body: body.trim(),
    attachmentIds,
  })
  if (internal) {
    await TicketModel.updateOne({ _id: doc._id }, { $set: { updatedAt: new Date() } })
    return { status: t.status, emailIds: [] as string[] }
  }

  const now = new Date()
  const next = nextStatus && isTicketStatus(nextStatus) && nextStatus !== 'new' ? nextStatus : DEFAULT_STATUS_AFTER_STAFF_REPLY
  const env = await slaEnv()
  const set: Record<string, unknown> = {
    ...statusPatch(t.status, next, now),
    ...slaSet(doc.sla, env, now, { firstResponse: true, status: { from: t.status, to: next } }),
    awaitingStaff: false,
    lastActivityAt: now,
    lastStaffReplyAt: now,
  }
  if (!doc.firstResponseAt) set.firstResponseAt = now
  // The first agent to answer an unassigned ticket takes it.
  const autoAssign = !t.assignee?.id
  if (autoAssign) set.assignee = { id: staff.id, name: staff.name, email: staff.email }
  await TicketModel.updateOne({ _id: doc._id }, { $set: set, $inc: { replyCount: 1 } })
  if (autoAssign) await addEvent(doc._id, 'assignee', staffAuthor(staff), { to: staff.name, isPublic: false })
  if (next !== t.status) await addEvent(doc._id, 'status', staffAuthor(staff), { from: t.status, to: next, isPublic: true })

  const emailId = await queueEmail({
    to: [t.requester.email],
    subject: mail.ticketRepliedSubject(t),
    element: mail.TicketReplied({
      locale: t.locale,
      name: t.requester.name,
      trackingId: t.trackingId,
      subject: t.subject,
      url: customerAccessUrl(t),
      staffName: staff.name,
      message: excerpt(body.trim()),
      statusText: statusLabel(next, t.locale, 'customer'),
      resolved: next === 'resolved' || next === 'closed',
      rateUrl: env.csatEnabled ? rateUrl(t) : undefined,
    }),
    ref: { kind: 'ticket', id: t.id },
  })
  return { status: next, emailIds: [emailId] }
}

export type TicketPatch = {
  status?: TicketStatus
  priority?: TicketPriority
  categoryId?: string
  /** Staff id, or null to unassign. */
  assigneeId?: string | null
  subject?: string
}

/**
 * Change ticket fields. Each change is recorded as an event (only status changes are shown to the
 * customer). Agents can only move tickets into their own categories and only assign themselves;
 * assigning others needs ticket:assign.
 */
export async function updateTicket(
  ticketId: string,
  staff: StaffActor,
  scope: StaffScope,
  patch: TicketPatch,
  { notifyCustomer = true }: { notifyCustomer?: boolean } = {},
) {
  const doc = await loadInScope(scope, ticketId)
  const t = ticketRef(doc)
  const now = new Date()
  const set: Record<string, unknown> = {}
  const changed: string[] = []
  const events: [TicketEventType, string | undefined, string | undefined, boolean][] = []
  const emailIds: string[] = []

  if (patch.subject !== undefined && patch.subject.trim() !== t.subject) {
    validateText(patch.subject, 'x')
    set.subject = patch.subject.trim()
    events.push(['subject', t.subject, set.subject as string, false])
    changed.push('subject')
  }
  if (patch.priority && patch.priority !== t.priority) {
    if (!isTicketPriority(patch.priority)) throw new TicketError('validation', 'priority')
    set.priority = patch.priority
    events.push(['priority', t.priority, patch.priority, false])
    changed.push('priority')
  }
  let categoryId = t.categoryId
  let newCategory: TicketCategory | null = null
  if (patch.categoryId && patch.categoryId !== t.categoryId) {
    const category = await getCategory(patch.categoryId)
    if (!category || !inScope(scope, category.id)) throw new TicketError('invalid_category')
    set.categoryId = new mongoose.Types.ObjectId(category.id)
    categoryId = category.id
    newCategory = category
    const from = await getCategory(t.categoryId)
    events.push(['category', from?.name.id, category.name.id, false])
    changed.push('category')
  }
  let newAssignee: { id: string; name: string; email: string } | null | undefined
  if (patch.assigneeId !== undefined && (patch.assigneeId ?? null) !== (t.assignee?.id ?? null)) {
    if (patch.assigneeId === null) {
      if (t.assignee?.id !== staff.id && !can(staff.role, { ticket: ['assign'] })) throw new TicketError('forbidden')
      newAssignee = null
    } else {
      if (patch.assigneeId !== staff.id && !can(staff.role, { ticket: ['assign'] })) throw new TicketError('forbidden')
      const candidates = await assignableStaff(categoryId)
      const member = candidates.find((m) => m.id === patch.assigneeId)
      if (!member) throw new TicketError('invalid_assignee')
      newAssignee = { id: member.id, name: member.name, email: member.email }
    }
    set.assignee = newAssignee
    events.push(['assignee', t.assignee?.name, newAssignee?.name, false])
    changed.push('assignee')
  }
  if (patch.status && patch.status !== t.status) {
    if (!isTicketStatus(patch.status)) throw new TicketError('validation', 'status')
    Object.assign(set, statusPatch(t.status, patch.status, now))
    if (patch.status === 'resolved' || patch.status === 'closed') set.awaitingStaff = false
    events.push(['status', t.status, patch.status, true])
    changed.push('status')
  }
  if (!changed.length) return { changed, emailIds }

  // SLA: new targets/mode for a new priority or category, then the status transition.
  const env = await slaEnv()
  const retarget =
    changed.includes('priority') || changed.includes('category')
      ? {
          priority: (set.priority as TicketPriority | undefined) ?? t.priority,
          calendar: (newCategory ?? (await getCategory(t.categoryId)))?.calendar ?? 'business',
        }
      : undefined
  Object.assign(
    set,
    slaSet(doc.sla, env, now, {
      retarget,
      status: changed.includes('status') ? { from: t.status, to: patch.status! } : undefined,
    }),
  )

  await TicketModel.updateOne({ _id: doc._id }, { $set: set })
  for (const [type, from, to, isPublic] of events) await addEvent(doc._id, type, staffAuthor(staff), { from, to, isPublic })

  const after = ticketRef({ ...doc, ...set } as Doc)
  if (newAssignee && newAssignee.id !== staff.id) {
    const category = await getCategory(after.categoryId)
    emailIds.push(
      await queueEmail({
        to: [newAssignee.email],
        subject: mail.staffTicketSubject('assigned', after),
        element: mail.StaffAssigned({ ...staffEmailData(after, category), by: staff.name }),
        ref: { kind: 'ticket', id: t.id },
      }),
    )
  }
  if (notifyCustomer && patch.status && changed.includes('status') && (patch.status === 'resolved' || patch.status === 'closed')) {
    const statusText = statusLabel(patch.status, after.locale, 'customer')
    emailIds.push(
      await queueEmail({
        to: [after.requester.email],
        subject: mail.ticketStatusSubject({ locale: after.locale, trackingId: after.trackingId, statusText }),
        element: mail.TicketStatusChanged({
          locale: after.locale,
          name: after.requester.name,
          trackingId: after.trackingId,
          subject: after.subject,
          url: customerAccessUrl(after),
          statusText,
          resolved: patch.status === 'resolved',
          rateUrl: env.csatEnabled ? rateUrl(after) : undefined,
        }),
        ref: { kind: 'ticket', id: t.id },
      }),
    )
  }
  return { changed, emailIds }
}

/** Apply the same patch to many tickets; tickets outside the scope or failing validation are skipped. */
export async function bulkUpdateTickets(ticketIds: string[], staff: StaffActor, scope: StaffScope, patch: TicketPatch) {
  const results = { updated: [] as string[], skipped: [] as { id: string; reason: string }[], emailIds: [] as string[] }
  for (const id of ticketIds.slice(0, 100)) {
    try {
      const res = await updateTicket(id, staff, scope, patch)
      if (res.changed.length) results.updated.push(id)
      results.emailIds.push(...res.emailIds)
    } catch (error) {
      results.skipped.push({ id, reason: error instanceof TicketError ? error.code : 'error' })
    }
  }
  return results
}

/** Invalidate every access link sent for this ticket (e.g. an email was forwarded by mistake). */
export async function revokeAccessLinks(ticketId: string, scope: StaffScope) {
  const doc = await loadInScope(scope, ticketId)
  await TicketModel.updateOne({ _id: doc._id }, { $inc: { accessVersion: 1 } })
}

// ---------------------------------------------------------------------------------------------
// Worker

/** Close tickets resolved more than AUTO_CLOSE_RESOLVED_DAYS ago. */
export async function autoCloseResolvedTickets(now = new Date()) {
  await connectDb()
  const cutoff = new Date(now.getTime() - AUTO_CLOSE_RESOLVED_DAYS * 24 * 60 * 60 * 1000)
  const due = await TicketModel.find({ status: 'resolved', resolvedAt: { $lte: cutoff } }, { _id: 1 }).limit(500).lean<Doc[]>()
  let closed = 0
  for (const { _id } of due) {
    const res = await TicketModel.updateOne({ _id, status: 'resolved' }, { $set: { status: 'closed', closedAt: now } })
    if (res.modifiedCount) {
      closed++
      await addEvent(_id, 'auto_closed', { type: 'system', name: 'DF18' }, { from: 'resolved', to: 'closed', isPublic: true })
    }
  }
  return { closed }
}

type SlaAlert = { kind: 'warning' | 'breach'; timer: 'firstResponse' | 'resolution'; due: Date | null }

/**
 * SLA watch (worker, every minute): running clocks past their warning threshold or due time get
 * `warnedAt`/`breachedAt`, a private timeline entry and an email — warnings to the assignee (or the
 * category's agents), breaches also to the category's agents and the escalation addresses.
 */
export async function checkSlaTimers(now = new Date()) {
  await connectDb()
  const env = await slaEnv()
  const timers = ['firstResponse', 'resolution'] as const
  const candidates = await TicketModel.find({
    status: { $in: ['new', 'open'] },
    $or: timers.flatMap((k) => [
      { [`sla.${k}.metAt`]: null, [`sla.${k}.breachedAt`]: null, [`sla.${k}.dueAt`]: { $lte: now } },
      { [`sla.${k}.metAt`]: null, [`sla.${k}.warnedAt`]: null, [`sla.${k}.warnAt`]: { $lte: now } },
    ]),
  })
    .limit(200)
    .lean<Doc[]>()

  let warned = 0
  let breached = 0
  const emailIds: string[] = []
  for (const doc of candidates) {
    const sla = readSla(doc.sla)
    if (!sla) continue
    const set: Record<string, unknown> = {}
    const guard: Record<string, unknown> = {}
    const alerts: SlaAlert[] = []
    for (const k of timers) {
      const timer = sla[k]
      if (timer.metAt || !timer.runningSince) continue
      if (timer.dueAt && timer.dueAt <= now && !timer.breachedAt) {
        set[`sla.${k}.breachedAt`] = timer.dueAt
        set[`sla.${k}.warnAt`] = null
        if (!timer.warnedAt) set[`sla.${k}.warnedAt`] = now
        guard[`sla.${k}.breachedAt`] = null
        alerts.push({ kind: 'breach', timer: k, due: timer.dueAt })
      } else if (timer.warnAt && timer.warnAt <= now && !timer.warnedAt) {
        set[`sla.${k}.warnedAt`] = now
        set[`sla.${k}.warnAt`] = null
        guard[`sla.${k}.warnedAt`] = null
        alerts.push({ kind: 'warning', timer: k, due: timer.dueAt })
      }
    }
    if (!alerts.length) continue
    // Only one worker run may claim an alert.
    const res = await TicketModel.updateOne({ _id: doc._id, ...guard }, { $set: set })
    if (!res.modifiedCount) continue

    const t = ticketRef(doc)
    const category = await getCategory(t.categoryId)
    const categoryRecipients = await staffRecipients(category)
    for (const alert of alerts) {
      if (alert.kind === 'breach') breached++
      else warned++
      await addEvent(doc._id, alert.kind === 'breach' ? 'sla_breach' : 'sla_warning', { type: 'system', name: 'SLA' }, {
        from: alert.timer,
        to: alert.due?.toISOString(),
        isPublic: false,
      })
      const to =
        alert.kind === 'breach'
          ? [...new Set([...(t.assignee?.email ? [t.assignee.email] : []), ...categoryRecipients, ...env.escalationEmails])]
          : t.assignee?.email
            ? [t.assignee.email]
            : categoryRecipients
      emailIds.push(
        await queueEmail({
          to,
          subject: mail.staffSlaSubject({ number: t.number, subject: t.subject, kind: alert.kind, timer: alert.timer }),
          element: mail.StaffSlaAlert({
            ...staffEmailData(t, category),
            kind: alert.kind,
            timer: alert.timer,
            due: alert.due ? formatWib(alert.due) : '—',
            left: alert.due ? formatDuration(alert.due.getTime() - now.getTime()) : undefined,
          }),
          ref: { kind: 'ticket-sla', id: t.id },
        }),
      )
    }
  }
  await deliverEmails(emailIds)
  return { checked: candidates.length, warned, breached }
}

// ---------------------------------------------------------------------------------------------
// Customer satisfaction

/** One rating per ticket, after it is resolved or closed (when CSAT is enabled). */
export async function submitCsat(ticketId: string, author: CustomerAuthor, input: unknown) {
  const data = csatInputSchema.parse(input)
  const env = await slaEnv()
  if (!env.csatEnabled) throw new TicketError('forbidden')
  const doc = await loadTicket(ticketId)
  const t = ticketRef(doc)
  if (t.status !== 'resolved' && t.status !== 'closed') throw new TicketError('validation', 'status')
  const now = new Date()
  const res = await TicketModel.updateOne(
    { _id: doc._id, 'csat.rating': { $exists: false } },
    { $set: { csat: { rating: data.rating, comment: data.comment || undefined, at: now } } },
  )
  if (!res.modifiedCount) throw new TicketError('validation', 'already_rated')
  await addEvent(doc._id, 'csat', { type: 'customer', id: author.customerId, name: author.name, email: author.email }, {
    to: String(data.rating),
    isPublic: false,
  })
  return { rating: data.rating }
}

// ---------------------------------------------------------------------------------------------
// Categories, canned responses, saved views (admin)

export async function saveCategory(id: string | null, input: unknown): Promise<{ id: string; data: CategoryInput }> {
  const data = categoryInputSchema.parse(input)
  await connectDb()
  const clash = await TicketCategoryModel.findOne({ key: data.key, ...(id ? { _id: { $ne: id } } : {}) }, { _id: 1 }).lean()
  if (clash) throw new TicketError('validation', 'key')
  if (id) {
    if (!isId(id)) throw new TicketError('not_found')
    const res = await TicketCategoryModel.updateOne({ _id: id }, { $set: data })
    if (!res.matchedCount) throw new TicketError('not_found')
    return { id, data }
  }
  const doc = await TicketCategoryModel.create(data)
  return { id: sid(doc._id), data }
}

/** Categories with tickets can't be deleted (deactivate them instead). */
export async function deleteCategory(id: string) {
  if (!isId(id)) throw new TicketError('not_found')
  await connectDb()
  if (await TicketModel.exists({ categoryId: id })) throw new TicketError('in_use')
  await TicketCategoryModel.deleteOne({ _id: id })
}

export async function saveCannedResponse(id: string | null, input: unknown): Promise<{ id: string; data: CannedInput }> {
  const data = cannedInputSchema.parse(input)
  await connectDb()
  if (id) {
    if (!isId(id)) throw new TicketError('not_found')
    const res = await CannedResponseModel.updateOne({ _id: id }, { $set: data })
    if (!res.matchedCount) throw new TicketError('not_found')
    return { id, data }
  }
  const doc = await CannedResponseModel.create(data)
  return { id: sid(doc._id), data }
}

export async function deleteCannedResponse(id: string) {
  if (!isId(id)) throw new TicketError('not_found')
  await connectDb()
  await CannedResponseModel.deleteOne({ _id: id })
}

/** Create or rename a saved view. Only the owner edits it; sharing needs ticket:manage. */
export async function saveTicketView(staff: StaffActor, id: string | null, input: unknown): Promise<{ id: string; data: ViewInput }> {
  const data = viewInputSchema.parse(input)
  if (data.shared && !can(staff.role, { ticket: ['manage'] })) data.shared = false
  await connectDb()
  if (id) {
    if (!isId(id)) throw new TicketError('not_found')
    const res = await TicketViewModel.updateOne({ _id: id, ownerId: staff.id }, { $set: data })
    if (!res.matchedCount) throw new TicketError('not_found')
    return { id, data }
  }
  const doc = await TicketViewModel.create({ ...data, ownerId: staff.id })
  return { id: sid(doc._id), data }
}

export async function deleteTicketView(staff: StaffActor, id: string) {
  if (!isId(id)) throw new TicketError('not_found')
  await connectDb()
  const filter = can(staff.role, { ticket: ['manage'] }) ? { _id: id } : { _id: id, ownerId: staff.id }
  const res = await TicketViewModel.deleteOne(filter)
  if (!res.deletedCount) throw new TicketError('not_found')
}

/** Bytes of a stored attachment (callers check access first with get*File). */
export async function readTicketFile(file: { key: string }) {
  return getPrivateStorage().get(file.key)
}
