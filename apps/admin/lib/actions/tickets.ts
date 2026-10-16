'use server'

import { can } from '@df18/auth/permissions'
import { connectDb } from '@df18/db'
import { recordAudit } from '@df18/db/admin'
import { TicketModel } from '@df18/db/models'
import {
  attachmentErrorMessage,
  MAX_SUBJECT_LENGTH,
  staffReplyStatuses,
  ticketPriorities,
  ticketStatuses,
  type AttachmentErrorCode,
  type TicketStatus,
  type UploadedFile,
} from '@df18/ticketing'
import {
  messageBodySchema,
  supportSettingsSchema,
  ticketTextSchema,
} from '@df18/ticketing/schemas'
import { getStaffTicket, inScope, isId, listStaffMembers, staffScope } from '@df18/ticketing/queries'
import { getSupportSettings, saveSupportSettings } from '@df18/ticketing/settings'
import {
  addStaffMessage,
  bulkUpdateTickets,
  deleteCannedResponse,
  deleteCategory,
  deleteTicketView,
  deliverEmails,
  openTicket,
  revokeAccessLinks,
  saveCannedResponse,
  saveCategory,
  saveTicketView,
  TicketError,
  updateTicket,
  type StaffActor,
  type TicketPatch,
} from '@df18/ticketing/service'
import { after } from 'next/server'
import { z } from 'zod'
import type { Staff } from '@/lib/auth'
import { ActionError, fieldErrors, runAction } from './helpers'

/**
 * Staff side of ticketing. Every action re-derives the caller's scope (categories they handle),
 * records an audit entry, and delivers queued emails only after the response.
 */

const actorOf = (s: Staff): StaffActor => ({ id: s.id, name: s.name, email: s.email, role: s.role })

const attachmentCodes = new Set<string>(['empty', 'too_large', 'too_many', 'total_too_large', 'type_not_allowed', 'unrecognized', 'infected', 'scan_unavailable'])

const validationMessages: Record<string, [field: string, message: string]> = {
  subject: ['subject', `Subjek harus 3–${MAX_SUBJECT_LENGTH} karakter.`],
  body: ['body', 'Tulis pesan terlebih dahulu (maks. 20.000 karakter).'],
  requester: ['email', 'Nama (min. 2 karakter) dan email pemohon harus valid.'],
  key: ['key', 'Kunci sudah dipakai kategori lain.'],
  priority: ['priority', 'Prioritas tidak valid.'],
  status: ['status', 'Status tidak valid.'],
}

/** TicketError → Indonesian message (+ the form field it belongs to). Other errors pass through. */
function ticketFailure(error: unknown): never {
  if (!(error instanceof TicketError)) throw error
  const { code, detail, file } = error
  if (attachmentCodes.has(code)) {
    const message = attachmentErrorMessage(code as AttachmentErrorCode, 'id', detail)
    const text = file ? `${file}: ${message}` : message
    throw new ActionError(text, { files: text })
  }
  switch (code) {
    case 'validation': {
      const [field, message] = validationMessages[detail ?? ''] ?? ['', 'Data tidak valid.']
      throw new ActionError(message, field ? { [field]: message } : undefined)
    }
    case 'not_found':
      throw new ActionError('Data tidak ditemukan atau berada di luar kategori yang Anda tangani.')
    case 'forbidden':
      throw new ActionError('Anda hanya dapat menugaskan tiket ke diri sendiri. Menugaskan petugas lain memerlukan izin penugasan.')
    case 'closed':
      throw new ActionError('Tiket sudah ditutup.')
    case 'invalid_category':
      throw new ActionError('Kategori tidak tersedia atau di luar cakupan Anda.', { categoryId: 'Pilih kategori lain.' })
    case 'invalid_assignee':
      throw new ActionError('Petugas tersebut tidak menangani kategori tiket ini.', { assigneeId: 'Pilih petugas lain.' })
    case 'in_use':
      throw new ActionError('Kategori ini masih dipakai tiket sehingga tidak dapat dihapus. Nonaktifkan saja agar tidak bisa dipilih lagi.')
    default:
      throw new ActionError('Terjadi kesalahan.')
  }
}

function deliverLater(ids: string[]) {
  if (ids.length) after(() => deliverEmails(ids))
}

async function ticketEntity(id: string) {
  await connectDb()
  const t = await TicketModel.findById(id, { number: 1 }).lean<{ number?: number }>()
  return { type: 'ticket', id, label: t?.number ? `#${t.number}` : id }
}

async function uploadedFiles(form: FormData): Promise<UploadedFile[]> {
  const out: UploadedFile[] = []
  for (const f of form.getAll('files')) {
    // An untouched file input submits a nameless, empty File.
    if (!(f instanceof File) || (!f.name && !f.size)) continue
    out.push({ name: f.name, type: f.type, bytes: Buffer.from(await f.arrayBuffer()) })
  }
  return out
}

const text = (form: FormData, key: string) => {
  const v = form.get(key)
  return typeof v === 'string' ? v : ''
}

// ---------------------------------------------------------------------------------------------
// Conversation

/** Reply to the customer or add an internal note (multipart: body, mode, nextStatus, files[]). */
export async function sendTicketMessageAction(ticketId: string, form: FormData) {
  return runAction({ ticket: ['write'] }, async ({ staff, actor }) => {
    const internal = text(form, 'mode') === 'note'
    const body = messageBodySchema.safeParse(text(form, 'body'))
    if (!body.success) throw new ActionError('Tulis pesan terlebih dahulu.', { body: 'Pesan wajib diisi (maks. 20.000 karakter).' })
    const raw = text(form, 'nextStatus')
    const nextStatus = (staffReplyStatuses as readonly string[]).includes(raw) ? (raw as TicketStatus) : undefined
    const files = await uploadedFiles(form)
    const scope = await staffScope(staff)
    const res = await addStaffMessage(ticketId, actorOf(staff), scope, { body: body.data, files, internal, nextStatus }).catch(ticketFailure)
    await recordAudit(
      actor,
      internal ? 'ticket.note' : 'ticket.reply',
      await ticketEntity(ticketId),
      internal ? { attachments: files.length } : { status: res.status, attachments: files.length },
    )
    deliverLater(res.emailIds)
    return { data: { status: res.status }, message: internal ? 'Catatan internal disimpan.' : 'Balasan terkirim ke pelanggan.' }
  })
}

// ---------------------------------------------------------------------------------------------
// Ticket fields

const objectId = z.string().regex(/^[a-f0-9]{24}$/, 'ID tidak valid')

const patchSchema = z.object({
  status: z.enum(ticketStatuses).optional(),
  priority: z.enum(ticketPriorities).optional(),
  categoryId: objectId.optional(),
  assigneeId: z.string().min(1).max(64).nullable().optional(),
  subject: z.string().trim().min(3).max(MAX_SUBJECT_LENGTH).optional(),
})

export async function updateTicketAction(ticketId: string, input: unknown) {
  return runAction({ ticket: ['write'] }, async ({ staff, actor }) => {
    const patch: TicketPatch = patchSchema.parse(input)
    const scope = await staffScope(staff)
    const before = await getStaffTicket(scope, ticketId)
    if (!before) ticketFailure(new TicketError('not_found'))
    const res = await updateTicket(ticketId, actorOf(staff), scope, patch).catch(ticketFailure)
    if (!res.changed.length) return { data: { changed: [] as string[] }, message: 'Tidak ada perubahan.' }
    const from: Record<string, unknown> = {
      subject: before.subject,
      priority: before.priority,
      status: before.status,
      category: before.categoryId,
      assignee: before.assignee?.id ?? null,
    }
    const to: Record<string, unknown> = {
      subject: patch.subject,
      priority: patch.priority,
      status: patch.status,
      category: patch.categoryId,
      assignee: patch.assigneeId ?? null,
    }
    await recordAudit(actor, 'ticket.update', { type: 'ticket', id: ticketId, label: `#${before.number}` }, {
      changed: res.changed,
      ...Object.fromEntries(res.changed.map((f) => [f, { from: from[f], to: to[f] }])),
    })
    deliverLater(res.emailIds)
    return { data: { changed: res.changed }, message: 'Tiket diperbarui.' }
  })
}

const skipReasons: Record<string, string> = {
  not_found: 'di luar cakupan',
  forbidden: 'tanpa izin',
  invalid_assignee: 'petugas tidak menangani kategorinya',
  invalid_category: 'kategori tidak valid',
  validation: 'data tidak valid',
}

export async function bulkUpdateTicketsAction(ids: unknown, input: unknown) {
  return runAction({ ticket: ['write'] }, async ({ staff, actor }) => {
    const ticketIds = z.array(objectId).min(1, 'Pilih minimal satu tiket.').max(100).parse(ids)
    const patch: TicketPatch = patchSchema.omit({ subject: true }).parse(input)
    if (!Object.values(patch).some((v) => v !== undefined)) throw new ActionError('Pilih perubahan yang akan diterapkan.')
    if (patch.assigneeId !== undefined && patch.assigneeId !== staff.id && !can(staff.role, { ticket: ['assign'] }))
      throw new ActionError('Menugaskan tiket ke petugas lain memerlukan izin penugasan.')
    const scope = await staffScope(staff)
    const res = await bulkUpdateTickets(ticketIds, actorOf(staff), scope, patch)
    await recordAudit(actor, 'ticket.bulk', { type: 'ticket', label: `${ticketIds.length} tiket` }, {
      patch,
      updated: res.updated,
      skipped: res.skipped,
    })
    deliverLater(res.emailIds)
    const unchanged = ticketIds.length - res.updated.length - res.skipped.length
    const reasons = [...new Set(res.skipped.map((s) => skipReasons[s.reason] ?? 'gagal'))].join(', ')
    const parts = [`${res.updated.length} tiket diperbarui`]
    if (unchanged > 0) parts.push(`${unchanged} sudah sesuai`)
    if (res.skipped.length) parts.push(`${res.skipped.length} dilewati (${reasons})`)
    return { data: { updated: res.updated.length, skipped: res.skipped.length }, message: `${parts.join(', ')}.` }
  })
}

/** Invalidate every emailed access link (the customer can request a new one with the tracking ID). */
export async function revokeAccessLinksAction(ticketId: string) {
  return runAction({ ticket: ['write'] }, async ({ staff, actor }) => {
    const scope = await staffScope(staff)
    await revokeAccessLinks(ticketId, scope).catch(ticketFailure)
    await recordAudit(actor, 'ticket.revoke_links', await ticketEntity(ticketId))
    return { data: undefined, message: 'Semua tautan akses lama tidak berlaku lagi.' }
  })
}

// ---------------------------------------------------------------------------------------------
// New ticket on a customer's behalf

const newTicketSchema = ticketTextSchema.extend({
  name: z.string().trim().min(2).max(120),
  email: z.email('Email tidak valid').trim().toLowerCase().max(254),
  company: z.string().trim().max(160).optional(),
  phone: z.string().trim().max(40).optional(),
  categoryId: objectId,
  priority: z.enum(ticketPriorities),
  locale: z.enum(['id', 'en']).default('id'),
})

export async function createTicketAction(form: FormData) {
  return runAction({ ticket: ['write'] }, async ({ staff, actor }) => {
    const optional = (k: string) => text(form, k).trim() || undefined
    const data = newTicketSchema.parse({
      subject: text(form, 'subject'),
      body: text(form, 'body'),
      name: text(form, 'name'),
      email: text(form, 'email'),
      company: optional('company'),
      phone: optional('phone'),
      categoryId: text(form, 'categoryId'),
      priority: text(form, 'priority'),
      locale: optional('locale'),
    })
    const scope = await staffScope(staff)
    if (!inScope(scope, data.categoryId)) throw new ActionError('Kategori di luar cakupan Anda.', { categoryId: 'Pilih kategori yang Anda tangani.' })
    const files = await uploadedFiles(form)
    const res = await openTicket({
      categoryId: data.categoryId,
      subject: data.subject,
      body: data.body,
      priority: data.priority,
      locale: data.locale,
      channel: 'staff',
      requester: { name: data.name, email: data.email, company: data.company, phone: data.phone },
      files,
      staff: actorOf(staff),
      allowRestricted: true,
    }).catch(ticketFailure)
    await recordAudit(actor, 'ticket.create', { type: 'ticket', id: res.id, label: `#${res.number}` }, {
      channel: 'staff',
      categoryId: data.categoryId,
      priority: data.priority,
      attachments: files.length,
    })
    deliverLater(res.emailIds)
    return { data: { id: res.id }, message: `Tiket #${res.number} dibuat. Pelanggan menerima email konfirmasi.` }
  })
}

// ---------------------------------------------------------------------------------------------
// Categories & canned responses (ticket:manage)

export async function saveCategoryAction(id: string | null, input: unknown) {
  return runAction({ ticket: ['manage'] }, async ({ actor }) => {
    const agentIds = z.array(z.string()).optional().parse((input as { agentIds?: unknown })?.agentIds) ?? []
    if (agentIds.length) {
      const members = await listStaffMembers()
      const known = new Set(members.filter((m) => can(m.role, { ticket: ['read'] })).map((m) => m.id))
      if (agentIds.some((a) => !known.has(a))) throw new ActionError('Daftar agen berisi pengguna yang tidak dapat membaca tiket.', { agentIds: 'Pilih ulang agen.' })
    }
    const saved = await saveCategory(id, input).catch(ticketFailure)
    await recordAudit(actor, 'ticket_category.save', { type: 'ticket_category', id: saved.id, label: saved.data.key }, { created: !id, ...saved.data })
    return { data: { id: saved.id }, message: id ? 'Kategori disimpan.' : 'Kategori dibuat.' }
  })
}

export async function deleteCategoryAction(id: string) {
  return runAction({ ticket: ['manage'] }, async ({ actor }) => {
    await deleteCategory(id).catch(ticketFailure)
    await recordAudit(actor, 'ticket_category.delete', { type: 'ticket_category', id })
    return { data: undefined, message: 'Kategori dihapus.' }
  })
}

export async function saveCannedAction(id: string | null, input: unknown) {
  return runAction({ ticket: ['manage'] }, async ({ actor }) => {
    const saved = await saveCannedResponse(id, input).catch(ticketFailure)
    await recordAudit(actor, 'canned.save', { type: 'canned', id: saved.id, label: saved.data.title }, {
      created: !id,
      categoryIds: saved.data.categoryIds,
      active: saved.data.active,
    })
    return { data: { id: saved.id }, message: id ? 'Template disimpan.' : 'Template dibuat.' }
  })
}

export async function deleteCannedAction(id: string) {
  return runAction({ ticket: ['manage'] }, async ({ actor }) => {
    await deleteCannedResponse(id).catch(ticketFailure)
    await recordAudit(actor, 'canned.delete', { type: 'canned', id })
    return { data: undefined, message: 'Template dihapus.' }
  })
}

// ---------------------------------------------------------------------------------------------
// Saved queue views

const viewKeys = ['status', 'priority', 'category', 'assignee', 'awaiting', 'q', 'sla', 'sort']

/** Keep only queue filter parameters (no paging) in a stable order. */
function cleanQuery(query: string) {
  const sp = new URLSearchParams(query.replace(/^\?/, ''))
  const out = new URLSearchParams()
  for (const k of viewKeys) {
    const v = sp.get(k)
    if (v) out.set(k, v.slice(0, 100))
  }
  return out.toString()
}

export async function saveTicketViewAction(input: unknown) {
  return runAction({ ticket: ['read'] }, async ({ staff, actor }) => {
    const raw = (input ?? {}) as { name?: unknown; query?: unknown; shared?: unknown }
    const saved = await saveTicketView(actorOf(staff), null, {
      name: raw.name,
      query: cleanQuery(typeof raw.query === 'string' ? raw.query : ''),
      shared: raw.shared === true,
    }).catch(ticketFailure)
    await recordAudit(actor, 'ticket_view.save', { type: 'ticket_view', id: saved.id, label: saved.data.name }, saved.data)
    return { data: { id: saved.id, query: saved.data.query }, message: 'Tampilan disimpan.' }
  })
}

export async function deleteTicketViewAction(id: string) {
  return runAction({ ticket: ['read'] }, async ({ staff, actor }) => {
    if (!isId(id)) throw new ActionError('Tampilan tidak ditemukan.')
    await deleteTicketView(actorOf(staff), id).catch(ticketFailure)
    await recordAudit(actor, 'ticket_view.delete', { type: 'ticket_view', id })
    return { data: undefined, message: 'Tampilan dihapus.' }
  })
}

// ---------------------------------------------------------------------------------------------
// Support settings: business hours, holidays, SLA targets (ticket:manage)

const settingsMessages: [RegExp, string][] = [
  [/^businessHours\.days/, 'Pilih minimal satu hari kerja.'],
  [/^businessHours\.(start|end)$/, 'Isi jam dengan format JJ:MM.'],
  [/^holidays\.\d+\.date$/, 'Tanggal tidak valid.'],
  [/^holidays\.\d+\.name$/, 'Nama hari libur wajib diisi (maks. 120 karakter).'],
  [/^targets\.\w+\.(firstResponse|resolution)$/, 'Isi target minimal 1 menit dan maksimal 365 hari.'],
  [/^warnPercent$/, 'Ambang peringatan harus 50–95 %.'],
  [/^(escalationEmails)\.\d+$/, 'Email tidak valid.'],
  [/^escalationEmails$/, 'Maksimal 20 alamat.'],
]

/** Cross-field checks the schema only runs once every field is valid; done here to report them together. */
function settingsRuleErrors(input: unknown) {
  const out: Record<string, string> = {}
  const v = (input ?? {}) as { businessHours?: { start?: unknown; end?: unknown }; targets?: Record<string, { firstResponse?: unknown; resolution?: unknown }> }
  const { start, end } = v.businessHours ?? {}
  if (typeof start === 'string' && typeof end === 'string' && /^\d{2}:\d{2}$/.test(start) && /^\d{2}:\d{2}$/.test(end) && end <= start)
    out['businessHours.end'] = 'Jam selesai harus setelah jam mulai.'
  for (const p of ticketPriorities) {
    const t = v.targets?.[p]
    if (typeof t?.firstResponse === 'number' && typeof t.resolution === 'number' && t.resolution < t.firstResponse)
      out[`targets.${p}.resolution`] = 'Target penyelesaian tidak boleh lebih cepat dari respons pertama.'
  }
  return out
}

export async function saveSupportSettingsAction(input: unknown) {
  return runAction({ ticket: ['manage'] }, async ({ staff, actor }) => {
    const parsed = supportSettingsSchema.safeParse(input)
    const rules = settingsRuleErrors(input)
    if (!parsed.success || Object.keys(rules).length) {
      const errors: Record<string, string> = {}
      for (const [path, message] of Object.entries(parsed.success ? {} : fieldErrors(parsed.error)))
        errors[path] = settingsMessages.find(([re]) => re.test(path))?.[1] ?? message
      for (const [path, message] of Object.entries(rules)) errors[path] = message
      throw new ActionError('Periksa kembali isian yang ditandai.', errors)
    }
    const before = await getSupportSettings()
    const saved = await saveSupportSettings(parsed.data, { id: staff.id, email: staff.email })
    const changed = (Object.keys(saved) as (keyof typeof saved)[]).filter((k) => JSON.stringify(saved[k]) !== JSON.stringify(before[k]))
    await recordAudit(actor, 'support_settings.save', { type: 'support_settings', id: 'global', label: 'Pengaturan SLA' }, {
      changed,
      businessHours: saved.businessHours,
      holidays: saved.holidays.length,
      targets: saved.targets,
      criticalAlwaysOn: saved.criticalAlwaysOn,
      warnPercent: saved.warnPercent,
      escalationEmails: saved.escalationEmails,
      csatEnabled: saved.csatEnabled,
    })
    return { data: undefined, message: 'Pengaturan SLA disimpan.' }
  })
}
