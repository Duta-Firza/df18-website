import { Schema } from 'mongoose'
import { defineModel, localizedString } from './util'

/**
 * Support ticketing (replaces HESK/TIMS). Customer-facing reads go through repos that only ever
 * select public messages; internal notes and private events never leave the admin.
 */
const STATUSES = ['new', 'open', 'pending', 'resolved', 'closed']
const PRIORITIES = ['low', 'medium', 'high', 'critical']

const optionalLocalized = { id: String, en: String, _id: false } as const

/** Ticket categories. Agents only see tickets in categories that list them in `agentIds`. */
export const TicketCategoryModel = defineModel(
  'TicketCategory',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      name: localizedString,
      description: optionalLocalized,
      /** public: selectable in the portal; restricted: created by staff or dedicated forms (CSIRT). */
      visibility: { type: String, enum: ['public', 'restricted'], default: 'public' },
      /** SLA calendar (Phase 5): business hours or around the clock. */
      calendar: { type: String, enum: ['business', '24x7'], default: 'business' },
      defaultPriority: { type: String, enum: PRIORITIES, default: 'medium' },
      agentIds: { type: [String], default: [] },
      /** Round-robin new tickets over agentIds. */
      autoAssign: { type: Boolean, default: false },
      /** Extra recipients of new-ticket notifications (e.g. sirt@ for CSIRT reports). */
      notifyEmails: { type: [String], default: [] },
      active: { type: Boolean, default: true },
      order: { type: Number, default: 0 },
    },
    { timestamps: true },
  ).index({ active: 1, order: 1 }),
  'ticket_categories',
)

/** One SLA clock (see @df18/ticketing/sla). */
const slaTimer = {
  targetMinutes: Number,
  elapsedMs: { type: Number, default: 0 },
  runningSince: Date,
  dueAt: Date,
  warnAt: Date,
  metAt: Date,
  warnedAt: Date,
  breachedAt: Date,
  _id: false,
} as const

const person = {
  id: String,
  name: String,
  email: String,
  _id: false,
} as const

export const TicketModel = defineModel(
  'Ticket',
  new Schema(
    {
      /** Sequential number for staff (#1001); customers mostly use the tracking ID. */
      number: { type: Number, required: true, unique: true },
      trackingId: { type: String, required: true, unique: true },
      subject: { type: String, required: true },
      categoryId: { type: Schema.Types.ObjectId, required: true },
      status: { type: String, enum: STATUSES, default: 'new' },
      priority: { type: String, enum: PRIORITIES, default: 'medium' },
      /** How the ticket was opened. */
      channel: { type: String, enum: ['portal', 'guest', 'staff', 'csirt'], default: 'portal' },
      locale: { type: String, enum: ['id', 'en'], default: 'id' },
      requester: {
        name: { type: String, required: true },
        /** Lowercased; registered customers see every ticket with their verified address. */
        email: { type: String, required: true },
        company: String,
        phone: String,
        customerId: String,
        _id: false,
      },
      assignee: { type: person, default: null },
      /** Bumped to revoke every emailed access link (see @df18/ticketing/tracking). */
      accessVersion: { type: Number, default: 1 },
      tags: { type: [String], default: [] },
      /** The last public message came from the customer (needs a staff answer). */
      awaitingStaff: { type: Boolean, default: true },
      replyCount: { type: Number, default: 0 },
      lastActivityAt: { type: Date, default: () => new Date() },
      lastCustomerActivityAt: Date,
      lastStaffReplyAt: Date,
      firstResponseAt: Date,
      resolvedAt: Date,
      closedAt: Date,
      /** CSIRT incident details (Phase 5). */
      incident: { type: Schema.Types.Mixed, default: undefined },
      /** SLA clocks: `mode` business/24x7, first response and resolution timers. */
      sla: {
        type: { mode: String, firstResponse: slaTimer, resolution: slaTimer, _id: false },
        default: undefined,
      },
      /** Customer satisfaction after resolution. */
      csat: { type: { rating: Number, comment: String, at: Date, _id: false }, default: undefined },
    },
    { timestamps: true },
  )
    .index({ status: 1, lastActivityAt: -1 })
    .index({ categoryId: 1, status: 1, lastActivityAt: -1 })
    .index({ 'assignee.id': 1, status: 1, lastActivityAt: -1 })
    .index({ 'requester.email': 1, createdAt: -1 })
    .index({ status: 1, resolvedAt: 1 })
    .index({ 'sla.firstResponse.warnAt': 1 }, { sparse: true })
    .index({ 'sla.firstResponse.dueAt': 1 }, { sparse: true })
    .index({ 'sla.resolution.warnAt': 1 }, { sparse: true })
    .index({ 'sla.resolution.dueAt': 1 }, { sparse: true })
    .index({ createdAt: -1 }),
  'tickets',
)

/**
 * Conversation entries. `reply` is visible to the customer, `note` is staff-only, `event` records a
 * change and is visible to the customer only when `public` is true (status changes, not assignments).
 */
export const TicketMessageModel = defineModel(
  'TicketMessage',
  new Schema(
    {
      ticketId: { type: Schema.Types.ObjectId, required: true },
      kind: { type: String, enum: ['reply', 'note', 'event'], required: true },
      public: { type: Boolean, required: true },
      author: {
        type: { type: String, enum: ['customer', 'staff', 'system'], required: true },
        id: String,
        name: String,
        email: String,
        _id: false,
      },
      body: String,
      event: { type: { type: String }, from: String, to: String, _id: false },
      attachmentIds: { type: [Schema.Types.ObjectId], default: [] },
    },
    { timestamps: { createdAt: true, updatedAt: false } },
  ).index({ ticketId: 1, createdAt: 1 }),
  'ticket_messages',
)

/** Attachment metadata; bytes live in private storage under `key`. */
export const TicketFileModel = defineModel(
  'TicketFile',
  new Schema(
    {
      ticketId: { type: Schema.Types.ObjectId, required: true },
      messageId: { type: Schema.Types.ObjectId, required: true },
      /** Attached to an internal note: never downloadable by the customer. */
      internal: { type: Boolean, required: true },
      key: { type: String, required: true },
      driver: { type: String, required: true },
      filename: { type: String, required: true },
      mime: { type: String, required: true },
      size: { type: Number, required: true },
      sha256: { type: String, required: true },
      scan: { type: String, enum: ['clean', 'skipped'], default: 'skipped' },
      uploadedBy: { type: { type: String }, id: String, email: String, _id: false },
    },
    { timestamps: { createdAt: true, updatedAt: false } },
  ).index({ ticketId: 1 }),
  'ticket_files',
)

/** Reusable reply snippets for agents (bilingual; empty `categoryIds` = every category). */
export const CannedResponseModel = defineModel(
  'CannedResponse',
  new Schema(
    {
      title: { type: String, required: true },
      body: { id: { type: String, required: true }, en: String, _id: false },
      categoryIds: { type: [String], default: [] },
      active: { type: Boolean, default: true },
      order: { type: Number, default: 0 },
    },
    { timestamps: true },
  ).index({ active: 1, order: 1 }),
  'canned_responses',
)

/** Saved queue filters: personal, or shared with every agent. */
export const TicketViewModel = defineModel(
  'TicketView',
  new Schema(
    {
      ownerId: { type: String, required: true },
      name: { type: String, required: true },
      /** Query string of the queue page (status=…&priority=…&assignee=…). */
      query: { type: String, default: '' },
      shared: { type: Boolean, default: false },
    },
    { timestamps: true },
  ).index({ ownerId: 1, createdAt: 1 }),
  'ticket_views',
)

/** Named sequences (ticket numbers). */
export const CounterModel = defineModel(
  'Counter',
  new Schema({ _id: { type: String }, seq: { type: Number, default: 0 } }, { versionKey: false }),
  'counters',
)

/** Support operations settings: business hours, holidays, SLA targets, escalation (single doc). */
export const SupportSettingsModel = defineModel(
  'SupportSettings',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      value: { type: Schema.Types.Mixed, required: true },
      updatedBy: { id: String, email: String, _id: false },
    },
    { timestamps: true },
  ),
  'support_settings',
)
