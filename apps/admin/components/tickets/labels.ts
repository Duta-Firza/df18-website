import {
  priorityLabel,
  statusLabel,
  ticketPriorities,
  ticketStatuses,
  type TicketChannel,
  type TicketMessage,
  type TicketPriority,
  type TicketStatus,
} from '@df18/ticketing'

/** Client-safe labels and tones for the ticket screens (staff wording, Indonesian). */

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary'

export const statusTone: Record<TicketStatus, Tone> = {
  new: 'primary',
  open: 'warning',
  pending: 'neutral',
  resolved: 'success',
  closed: 'neutral',
}

export const priorityTone: Record<TicketPriority, Tone> = {
  critical: 'danger',
  high: 'warning',
  medium: 'primary',
  low: 'neutral',
}

export const statusOptions = ticketStatuses.map((s) => ({ value: s, label: statusLabel(s, 'id', 'staff') }))
export const priorityOptions = ticketPriorities.map((p) => ({ value: p, label: priorityLabel(p, 'id') }))

export const channelLabel: Record<TicketChannel, string> = {
  portal: 'Portal',
  guest: 'Tamu',
  staff: 'Staf',
  csirt: 'CSIRT',
}

export const localeLabel = { id: 'Bahasa Indonesia', en: 'English' } as const

const status = (v?: string) => (v && (ticketStatuses as readonly string[]).includes(v) ? statusLabel(v as TicketStatus, 'id', 'staff') : (v ?? '—'))
const priority = (v?: string) => (v && (ticketPriorities as readonly string[]).includes(v) ? priorityLabel(v as TicketPriority, 'id') : (v ?? '—'))

/** One timeline line for an event message, e.g. "Budi mengubah status: Diproses → Selesai". */
export function eventText(m: Pick<TicketMessage, 'author' | 'event'>): string {
  const who = m.author.type === 'system' ? 'Sistem' : m.author.name || (m.author.type === 'customer' ? 'Pelanggan' : 'Staf')
  const e = m.event
  if (!e) return who
  switch (e.type) {
    case 'created':
      return `${who} membuat tiket`
    case 'status':
      return `${who} mengubah status: ${status(e.from)} → ${status(e.to)}`
    case 'priority':
      return `${who} mengubah prioritas: ${priority(e.from)} → ${priority(e.to)}`
    case 'category':
      return `${who} memindahkan kategori: ${e.from ?? '—'} → ${e.to ?? '—'}`
    case 'subject':
      return `${who} mengubah subjek: “${e.from ?? ''}” → “${e.to ?? ''}”`
    case 'assignee':
      if (!e.to) return `${who} melepas penugasan${e.from ? ` dari ${e.from}` : ''}`
      if (!e.from) return e.to === who ? `${who} mengambil alih tiket` : `${who} menugaskan tiket ke ${e.to}`
      return `${who} mengalihkan penugasan: ${e.from} → ${e.to}`
    case 'reopened':
      return `${who} membuka kembali tiket${e.from ? ` (sebelumnya ${status(e.from)})` : ''}`
    case 'closed_by_customer':
      return `${who} menutup tiket`
    case 'auto_closed':
      return 'Tiket ditutup otomatis setelah berstatus Selesai selama 7 hari'
    default:
      return `${who}: ${String((e as { type: string }).type)}`
  }
}
