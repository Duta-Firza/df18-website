/**
 * Database side of the support portal e2e test (run with tsx, environment from the root .env):
 *   tsx e2e/support-helper.ts <command> '<json args>'
 * Prints one `__RESULT__<json>` line. Commands:
 *   outbox  { to, subject?, after? }        newest outbox email to `to` (subject regex, ISO date)
 *   ticket  { trackingId }                  ticket id + every file (incl. internal ones)
 *   staff   { trackingId, body, internal, file? }   staff reply / internal note as a fake admin
 *   incident { trackingId }                 CSIRT report: category, priority, channel, replies, files, emails
 *   resolve { trackingId }                  mark the ticket resolved as a fake admin
 *   cleanup { emails }                      delete everything the test created for these addresses
 */
import { connectDb, disconnectDb } from '@df18/db'
import {
  EmailOutboxModel,
  RateLimitModel,
  TicketCategoryModel,
  TicketFileModel,
  TicketMessageModel,
  TicketModel,
} from '@df18/db/models'
import { getPrivateStorage } from '@df18/storage/private'
import { addStaffMessage, updateTicket } from '@df18/ticketing/service'

type Args = Record<string, unknown>

const staff = { id: 'e2e-staff', name: 'E2E Staff', email: 'e2e-staff@df18.test', role: 'admin' }
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

async function ticketByTracking(trackingId: string) {
  const ticket = await TicketModel.findOne({ trackingId }).lean()
  if (!ticket) throw new Error(`ticket ${trackingId} not found`)
  return ticket
}

const commands: Record<string, (args: Args) => Promise<unknown>> = {
  async outbox({ to, subject, after }) {
    const filter: Record<string, unknown> = { to: String(to).toLowerCase() }
    if (subject) filter.subject = { $regex: String(subject) }
    if (after) filter.createdAt = { $gte: new Date(String(after)) }
    const mail = await EmailOutboxModel.findOne(filter).sort({ createdAt: -1, _id: -1 }).lean()
    return mail ? { subject: mail.subject, html: mail.html, text: mail.text, ref: mail.ref } : null
  },

  async ticket({ trackingId }) {
    const ticket = await ticketByTracking(String(trackingId))
    const files = await TicketFileModel.find({ ticketId: ticket._id }).lean()
    return {
      id: String(ticket._id),
      status: ticket.status,
      files: files.map((f) => ({ id: String(f._id), filename: f.filename, internal: f.internal })),
    }
  },

  async staff({ trackingId, body, internal, file }) {
    const ticket = await ticketByTracking(String(trackingId))
    const upload = file as { name: string; text: string } | undefined
    const result = await addStaffMessage(
      String(ticket._id),
      staff,
      { all: true },
      {
        body: String(body),
        internal: Boolean(internal),
        files: upload ? [{ name: upload.name, bytes: Buffer.from(upload.text) }] : [],
      },
    )
    const message = await TicketMessageModel.findOne({ ticketId: ticket._id })
      .sort({ createdAt: -1, _id: -1 })
      .lean()
    return {
      status: result.status,
      fileIds: ((message?.attachmentIds as unknown[]) ?? []).map(String),
    }
  },

  async incident({ trackingId }) {
    const ticket = await ticketByTracking(String(trackingId))
    const [category, replies, files, emails] = await Promise.all([
      TicketCategoryModel.findById(ticket.categoryId).lean(),
      TicketMessageModel.find({ ticketId: ticket._id, kind: 'reply' })
        .sort({ createdAt: 1, _id: 1 })
        .lean(),
      TicketFileModel.find({ ticketId: ticket._id }).lean(),
      EmailOutboxModel.find({ 'ref.id': String(ticket._id) })
        .sort({ createdAt: 1, _id: 1 })
        .lean(),
    ])
    return {
      id: String(ticket._id),
      category: category?.key,
      priority: ticket.priority,
      channel: ticket.channel,
      status: ticket.status,
      subject: ticket.subject,
      incident: ticket.incident,
      csat: ticket.csat ? { rating: ticket.csat.rating, comment: ticket.csat.comment } : null,
      replies: replies.map((m) => ({ body: m.body, attachments: (m.attachmentIds ?? []).length })),
      files: files.map((f) => ({ filename: f.filename, mime: f.mime, internal: f.internal })),
      emails: emails.map((m) => ({ to: m.to, subject: m.subject })),
    }
  },

  async resolve({ trackingId }) {
    const ticket = await ticketByTracking(String(trackingId))
    return updateTicket(String(ticket._id), staff, { all: true }, { status: 'resolved' })
  },

  async cleanup({ emails }) {
    const addresses = (emails as string[]).map((e) => e.toLowerCase())
    const tickets = await TicketModel.find(
      { 'requester.email': { $in: addresses } },
      { _id: 1 },
    ).lean()
    const ticketIds = tickets.map((t) => t._id)
    const files = await TicketFileModel.find({ ticketId: { $in: ticketIds } }).lean()
    const storage = getPrivateStorage()
    for (const f of files) await storage.delete(String(f.key)).catch(() => undefined)

    const db = EmailOutboxModel.db.db!
    const users = await db
      .collection('customer_users')
      .find({ email: { $in: addresses } }, { projection: { _id: 1 } })
      .toArray()
    // The Mongo adapter stores ids as ObjectIds; match string copies too.
    const userIds = users.flatMap((u) => [u._id, String(u._id)])
    const stats = {
      files: (await TicketFileModel.deleteMany({ ticketId: { $in: ticketIds } })).deletedCount,
      messages: (await TicketMessageModel.deleteMany({ ticketId: { $in: ticketIds } }))
        .deletedCount,
      tickets: (await TicketModel.deleteMany({ _id: { $in: ticketIds } })).deletedCount,
      outbox: (
        await EmailOutboxModel.deleteMany({
          $or: [{ to: { $in: addresses } }, { 'ref.id': { $in: ticketIds.map(String) } }],
        })
      ).deletedCount,
      sessions: (await db.collection('customer_sessions').deleteMany({ userId: { $in: userIds } }))
        .deletedCount,
      accounts: (await db.collection('customer_accounts').deleteMany({ userId: { $in: userIds } }))
        .deletedCount,
      verifications: (
        await db.collection('customer_verifications').deleteMany({
          $or: [{ value: { $in: userIds.map(String) } }, { identifier: { $in: addresses } }],
        })
      ).deletedCount,
      users: (await db.collection('customer_users').deleteMany({ email: { $in: addresses } }))
        .deletedCount,
      // Counters the run hit: per address/ticket/account, and the local "unknown" client IP bucket.
      rateLimits: (
        await RateLimitModel.deleteMany({
          _id: {
            $regex: `^support:(.*(${[...addresses, ...ticketIds.map(String), ...users.map((u) => String(u._id))].map(escape).join('|')})|[a-z]+:ip:unknown):`,
          },
        })
      ).deletedCount,
      // Better Auth's own counters for the emailed links, from this machine only.
      authRateLimits: (
        await db.collection('customer_rate_limits').deleteMany({
          key: { $regex: '^(127\\.0\\.0\\.1|::1|unknown)\\|/(verify-email|reset-password/)' },
        })
      ).deletedCount,
    }
    return stats
  },
}

const [command = '', raw = '{}'] = process.argv.slice(2)
const run = commands[command]
if (!run) {
  console.error(`unknown command: ${command}`)
  process.exit(1)
}
try {
  await connectDb()
  const result = await run(JSON.parse(raw) as Args)
  process.stdout.write(`\n__RESULT__${JSON.stringify(result ?? null)}\n`)
} finally {
  await disconnectDb()
}
