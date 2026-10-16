import { connectDb } from '@df18/db'
import { TicketMessageModel, TicketModel } from '@df18/db/models'
import mongoose from 'mongoose'
import { incidentTypeText, tlpCode, type IncidentDetails } from './incident'
import { activeStatuses, priorityLabel, statusLabel, ticketPriorities, type TicketPriority, type TicketStatus } from './model'
import { listCategories, listStaffMembers } from './queries'
import { calendarOf, getSupportSettings } from './settings'
import { timerStatus, type BusinessCalendar, type SlaMode, type SlaTimer, type TimerState } from './sla'
import type { LocalizedText, StaffScope } from './types'

/**
 * Support operations reporting (admin dashboard + CSV export). Periods are [from, to) instants;
 * days are bucketed in WIB. Everything respects the staff scope.
 */

type Doc = Record<string, unknown> & { _id: unknown }
const WIB = 7 * 60 * 60 * 1000
const wibDay = (d: Date) => new Date(d.getTime() + WIB).toISOString().slice(0, 10)
const minutesBetween = (a: unknown, b: unknown) =>
  a && b ? Math.max(0, (new Date(b as string).getTime() - new Date(a as string).getTime()) / 60_000) : null

function stats(values: number[]) {
  if (!values.length) return { count: 0, avgMinutes: null, medianMinutes: null, p90Minutes: null }
  const sorted = [...values].sort((a, b) => a - b)
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!
  return {
    count: values.length,
    avgMinutes: Math.round(values.reduce((n, v) => n + v, 0) / values.length),
    medianMinutes: Math.round(at(0.5)),
    p90Minutes: Math.round(at(0.9)),
  }
}

const scopeFilter = (scope: StaffScope): Record<string, unknown> =>
  scope.all ? {} : { categoryId: { $in: scope.categoryIds.map((id) => new mongoose.Types.ObjectId(id)) } }

function timerOf(raw: unknown): SlaTimer | null {
  const r = raw as Record<string, unknown> | undefined
  if (!r?.targetMinutes) return null
  const d = (v: unknown) => (v ? new Date(v as string) : null)
  return {
    targetMinutes: Number(r.targetMinutes),
    elapsedMs: Number(r.elapsedMs ?? 0),
    runningSince: d(r.runningSince),
    dueAt: d(r.dueAt),
    warnAt: d(r.warnAt),
    metAt: d(r.metAt),
    warnedAt: d(r.warnedAt),
    breachedAt: d(r.breachedAt),
  }
}

function slaStates(doc: Doc, calendar: BusinessCalendar, now: Date) {
  const sla = doc.sla as { mode?: SlaMode; firstResponse?: unknown; resolution?: unknown } | undefined
  if (!sla?.mode) return null
  const state = (raw: unknown): TimerState | null => {
    const t = timerOf(raw)
    return t ? timerStatus(t, now, { mode: sla.mode!, calendar }).state : null
  }
  return { firstResponse: state(sla.firstResponse), resolution: state(sla.resolution) }
}

type SlaTally = { met: number; late: number; open: number; compliance: number | null }

function tally(states: (TimerState | null)[]): SlaTally {
  let met = 0
  let late = 0
  let open = 0
  for (const s of states) {
    if (s === 'met') met++
    else if (s === 'met_late' || s === 'breached') late++
    else if (s) open++
  }
  return { met, late, open, compliance: met + late ? Math.round((met / (met + late)) * 1000) / 10 : null }
}

export type TicketReport = {
  from: string
  to: string
  totals: { created: number; resolved: number; backlog: number; unassigned: number; awaiting: number; breachedActive: number }
  firstResponse: ReturnType<typeof stats>
  resolution: ReturnType<typeof stats>
  sla: { firstResponse: SlaTally; resolution: SlaTally }
  backlogByStatus: { status: TicketStatus; count: number }[]
  byPriority: { priority: TicketPriority; created: number; backlog: number }[]
  byCategory: { id: string; name: LocalizedText; created: number; backlog: number }[]
  agents: { id: string; name: string; backlog: number; resolved: number; replies: number; firstResponse: number | null }[]
  daily: { date: string; created: number; resolved: number }[]
  csat: { count: number; average: number | null; distribution: Record<1 | 2 | 3 | 4 | 5, number> }
}

export async function ticketReport(scope: StaffScope, { from, to }: { from: Date; to: Date }, now = new Date()): Promise<TicketReport> {
  await connectDb()
  const base = scopeFilter(scope)
  const projection = {
    status: 1, priority: 1, categoryId: 1, assignee: 1, createdAt: 1, firstResponseAt: 1, resolvedAt: 1, awaitingStaff: 1, sla: 1, csat: 1,
  }
  const [created, resolvedDocs, backlogDocs, categories, settings, staff] = await Promise.all([
    TicketModel.find({ ...base, createdAt: { $gte: from, $lt: to } }, projection).lean<Doc[]>(),
    TicketModel.find({ ...base, resolvedAt: { $gte: from, $lt: to } }, projection).lean<Doc[]>(),
    TicketModel.find({ ...base, status: { $in: [...activeStatuses] } }, projection).lean<Doc[]>(),
    listCategories(),
    getSupportSettings(),
    listStaffMembers(),
  ])
  const calendar = calendarOf(settings)

  // Staff replies in the period, within scope.
  const replyMatch: Record<string, unknown> = { kind: 'reply', 'author.type': 'staff', createdAt: { $gte: from, $lt: to } }
  if (!scope.all) {
    const ids = await TicketModel.find(base, { _id: 1 }).lean<Doc[]>()
    replyMatch.ticketId = { $in: ids.map((d) => d._id) }
  }
  const replies = await TicketMessageModel.aggregate<{ _id: string; n: number }>([
    { $match: replyMatch },
    { $group: { _id: '$author.id', n: { $sum: 1 } } },
  ])

  const states = created.map((d) => slaStates(d, calendar, now)).filter(Boolean) as { firstResponse: TimerState | null; resolution: TimerState | null }[]
  const backlogStates = backlogDocs.map((d) => slaStates(d, calendar, now))

  const days: Record<string, { created: number; resolved: number }> = {}
  for (let d = new Date(from); d < to; d = new Date(d.getTime() + 86_400_000)) days[wibDay(d)] = { created: 0, resolved: 0 }
  for (const d of created) days[wibDay(new Date(d.createdAt as string))] ??= { created: 0, resolved: 0 }
  for (const d of created) days[wibDay(new Date(d.createdAt as string))]!.created++
  for (const d of resolvedDocs) {
    const key = wibDay(new Date(d.resolvedAt as string))
    days[key] ??= { created: 0, resolved: 0 }
    days[key].resolved++
  }

  const assigneeId = (d: Doc) => (d.assignee as { id?: string } | null)?.id
  const people = new Map(staff.map((m) => [m.id, m.name]))
  const agentIds = new Set<string>([
    ...backlogDocs.map(assigneeId),
    ...resolvedDocs.map(assigneeId),
    ...replies.map((r) => r._id),
  ].filter((id): id is string => Boolean(id)))

  const csatRatings = created
    .concat(resolvedDocs)
    .filter((d, i, all) => all.findIndex((x) => String(x._id) === String(d._id)) === i)
    .map((d) => (d.csat as { rating?: number } | undefined)?.rating)
    .filter((r): r is number => typeof r === 'number')
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } as Record<1 | 2 | 3 | 4 | 5, number>
  for (const r of csatRatings) distribution[r as 1 | 2 | 3 | 4 | 5]++

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    totals: {
      created: created.length,
      resolved: resolvedDocs.length,
      backlog: backlogDocs.length,
      unassigned: backlogDocs.filter((d) => !assigneeId(d)).length,
      awaiting: backlogDocs.filter((d) => d.awaitingStaff).length,
      breachedActive: backlogStates.filter((s) => s?.firstResponse === 'breached' || s?.resolution === 'breached').length,
    },
    firstResponse: stats(created.map((d) => minutesBetween(d.createdAt, d.firstResponseAt)).filter((v): v is number => v !== null)),
    resolution: stats(resolvedDocs.map((d) => minutesBetween(d.createdAt, d.resolvedAt)).filter((v): v is number => v !== null)),
    sla: { firstResponse: tally(states.map((s) => s.firstResponse)), resolution: tally(states.map((s) => s.resolution)) },
    backlogByStatus: activeStatuses.map((status) => ({ status, count: backlogDocs.filter((d) => d.status === status).length })),
    byPriority: ticketPriorities.map((priority) => ({
      priority,
      created: created.filter((d) => d.priority === priority).length,
      backlog: backlogDocs.filter((d) => d.priority === priority).length,
    })),
    byCategory: categories
      .filter((c) => scope.all || scope.categoryIds.includes(c.id))
      .map((c) => ({
        id: c.id,
        name: c.name,
        created: created.filter((d) => String(d.categoryId) === c.id).length,
        backlog: backlogDocs.filter((d) => String(d.categoryId) === c.id).length,
      })),
    agents: [...agentIds]
      .map((id) => {
        const firsts = created
          .filter((d) => assigneeId(d) === id)
          .map((d) => minutesBetween(d.createdAt, d.firstResponseAt))
          .filter((v): v is number => v !== null)
        return {
          id,
          name: people.get(id) ?? (backlogDocs.concat(resolvedDocs).map((d) => d.assignee as { id?: string; name?: string } | null).find((a) => a?.id === id)?.name ?? '—'),
          backlog: backlogDocs.filter((d) => assigneeId(d) === id).length,
          resolved: resolvedDocs.filter((d) => assigneeId(d) === id).length,
          replies: replies.find((r) => r._id === id)?.n ?? 0,
          firstResponse: firsts.length ? Math.round(firsts.reduce((n, v) => n + v, 0) / firsts.length) : null,
        }
      })
      .sort((a, b) => b.backlog - a.backlog || b.resolved - a.resolved),
    daily: Object.entries(days)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, v]) => ({ date, ...v })),
    csat: {
      count: csatRatings.length,
      average: csatRatings.length ? Math.round((csatRatings.reduce((n, r) => n + r, 0) / csatRatings.length) * 10) / 10 : null,
      distribution,
    },
  }
}

// ---------------------------------------------------------------------------------------------
// CSV

/** CSV cell: quoted, and neutralized when it would start a spreadsheet formula. */
export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? '' : String(value)
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return /[",\r\n;]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s
}

/** Rows → CSV with a UTF-8 BOM (Excel) and CRLF line endings. */
export function toCsv(rows: unknown[][]): string {
  return `\uFEFF${rows.map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n`
}

const wibText = (v: unknown) => {
  if (!v) return ''
  const d = new Date(v as string)
  return `${new Date(d.getTime() + WIB).toISOString().slice(0, 16).replace('T', ' ')}`
}

const stateText: Record<TimerState, string> = {
  met: 'Terpenuhi',
  met_late: 'Terpenuhi (terlambat)',
  breached: 'Terlewati',
  running: 'Berjalan',
  paused: 'Dijeda',
}

const channelText: Record<string, string> = { portal: 'Portal', guest: 'Tamu', staff: 'Staf', csirt: 'CSIRT' }

/** Tickets created in the period (max 10 000), one row each. */
export async function exportTicketsCsv(scope: StaffScope, { from, to }: { from: Date; to: Date }, now = new Date()) {
  await connectDb()
  const [docs, categories, settings] = await Promise.all([
    TicketModel.find({ ...scopeFilter(scope), createdAt: { $gte: from, $lt: to } })
      .sort({ createdAt: 1 })
      .limit(10_000)
      .lean<Doc[]>(),
    listCategories(),
    getSupportSettings(),
  ])
  const calendar = calendarOf(settings)
  const names = new Map(categories.map((c) => [c.id, c.name.id]))
  const header = [
    'Nomor', 'ID Pelacakan', 'Dibuat (WIB)', 'Subjek', 'Kategori', 'Prioritas', 'Status', 'Kanal', 'Bahasa',
    'Nama Pemohon', 'Email Pemohon', 'Perusahaan', 'Petugas', 'Respons Pertama (WIB)', 'Menit ke Respons Pertama',
    'SLA Respons Pertama', 'Selesai (WIB)', 'SLA Penyelesaian', 'Ditutup (WIB)', 'CSAT', 'Komentar CSAT', 'Tipe Insiden', 'TLP',
  ]
  const rows = docs.map((d) => {
    const requester = d.requester as { name: string; email: string; company?: string }
    const sla = slaStates(d, calendar, now)
    const incident = d.incident as IncidentDetails | undefined
    const csat = d.csat as { rating?: number; comment?: string } | undefined
    const fr = minutesBetween(d.createdAt, d.firstResponseAt)
    return [
      d.number,
      d.trackingId,
      wibText(d.createdAt),
      d.subject,
      names.get(String(d.categoryId)) ?? '',
      priorityLabel(d.priority as TicketPriority),
      statusLabel(d.status as TicketStatus),
      channelText[String(d.channel)] ?? d.channel,
      String(d.locale ?? 'id').toUpperCase(),
      requester.name,
      requester.email,
      requester.company ?? '',
      (d.assignee as { name?: string } | null)?.name ?? '',
      wibText(d.firstResponseAt),
      fr === null ? '' : Math.round(fr),
      sla?.firstResponse ? stateText[sla.firstResponse] : '',
      wibText(d.resolvedAt),
      sla?.resolution ? stateText[sla.resolution] : '',
      wibText(d.closedAt),
      csat?.rating ?? '',
      csat?.comment ?? '',
      incident?.incidentType ? incidentTypeText(incident) : '',
      incident?.tlp ? tlpCode(incident.tlp) : '',
    ]
  })
  return { csv: toCsv([header, ...rows]), count: rows.length }
}
