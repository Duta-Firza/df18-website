'use client'

import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { priorityLabel, statusLabel, type TicketPriority, type TicketStatus } from '@df18/ticketing/model'
import { Loader2, UserCheck, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Card, Pill, tableClass } from '@/components/ui/card'
import { Select } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { bulkUpdateTicketsAction } from '@/lib/actions/tickets'
import { priorityOptions, priorityTone, statusOptions, statusTone } from './labels'
import { SlaChip, type SlaBadge } from './sla'
import { IncidentBadge, type IncidentBadgeData } from './tlp'

export type QueueRow = {
  id: string
  number: number
  subject: string
  status: TicketStatus
  priority: TicketPriority
  category: string
  requester: { name: string; email: string; company?: string }
  assignee: string | null
  awaitingStaff: boolean
  activity: { relative: string; exact: string; iso: string }
  /** Nearest open SLA clock (null for tickets without SLA data). */
  sla: SlaBadge | null
  incident?: IncidentBadgeData
}

type Patch = { status?: string; priority?: string; assigneeId?: string | null }

/** Ticket queue with row selection and bulk actions (take over, assign, status, priority). */
export function QueueTable({
  rows,
  meId,
  canWrite,
  canAssign,
  staff,
}: {
  rows: QueueRow[]
  meId: string
  canWrite: boolean
  canAssign: boolean
  staff: { value: string; label: string }[]
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const ids = rows.map((r) => r.id)
  const visible = ids.filter((id) => selected.has(id))
  const all = visible.length === ids.length && ids.length > 0

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const apply = (patch: Patch) =>
    start(async () => {
      const res = await bulkUpdateTicketsAction(visible, patch)
      if (!res.ok) return toast(res.error, 'error')
      toast(res.message ?? 'Tiket diperbarui.', res.data.skipped ? 'info' : 'success')
      setSelected(new Set())
      router.refresh()
    })

  const onSelect = (key: keyof Patch) => (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value
    e.target.value = ''
    if (!v) return
    apply({ [key]: key === 'assigneeId' && v === '-' ? null : v })
  }

  return (
    <div className="flex flex-col gap-3">
      {canWrite && visible.length ? (
        <div role="region" aria-label="Aksi massal" className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-3 py-2 text-sm">
          <span className="font-medium">{visible.length} dipilih</span>
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => apply({ assigneeId: meId })}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <UserCheck aria-hidden />} Ambil alih
          </Button>
          {canAssign ? (
            <Select aria-label="Tugaskan ke" defaultValue="" disabled={pending} onChange={onSelect('assigneeId')} className="h-9 w-auto py-1">
              <option value="">Tugaskan ke…</option>
              <option value="-">— Lepas penugasan —</option>
              {staff.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          ) : null}
          <Select aria-label="Ubah status" defaultValue="" disabled={pending} onChange={onSelect('status')} className="h-9 w-auto py-1">
            <option value="">Ubah status…</option>
            {statusOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Select aria-label="Ubah prioritas" defaultValue="" disabled={pending} onChange={onSelect('priority')} className="h-9 w-auto py-1">
            <option value="">Ubah prioritas…</option>
            {priorityOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => setSelected(new Set())}>
            <X aria-hidden /> Batal
          </Button>
        </div>
      ) : null}
      <Card className="relative overflow-x-auto">
        <table className={tableClass}>
          <thead>
            <tr>
              {canWrite ? (
                <th className="w-10">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua tiket di halaman ini"
                    className="size-4 accent-[var(--primary)]"
                    checked={all}
                    onChange={() => setSelected(all ? new Set() : new Set(ids))}
                  />
                </th>
              ) : null}
              <th>Tiket</th>
              <th className="hidden xl:table-cell">Kategori</th>
              <th className="hidden xl:table-cell">Status · SLA</th>
              <th className="hidden xl:table-cell">Prioritas</th>
              <th className="hidden min-[1400px]:table-cell">Petugas</th>
              <th className="hidden md:table-cell xl:hidden">SLA</th>
              <th className="hidden text-right sm:table-cell">Aktivitas</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className={cn('hover:bg-surface-2/50', selected.has(t.id) && 'bg-primary/5')}>
                {canWrite ? (
                  <td className="w-10 align-top">
                    <input
                      type="checkbox"
                      aria-label={`Pilih tiket #${t.number}`}
                      className="mt-0.5 size-4 accent-[var(--primary)]"
                      checked={selected.has(t.id)}
                      onChange={() => toggle(t.id)}
                    />
                  </td>
                ) : null}
                <td className="min-w-64">
                  <Link href={`/tickets/${t.id}`} className="group block">
                    <span className="flex items-baseline gap-2">
                      {t.awaitingStaff ? (
                        <span className="relative top-[-1px] size-2 shrink-0 rounded-full bg-primary" title="Pelanggan menunggu balasan">
                          <span className="sr-only">Pelanggan menunggu balasan</span>
                        </span>
                      ) : null}
                      <span className="font-mono text-xs text-subtle">#{t.number}</span>
                      <span className={cn('line-clamp-2 wrap-anywhere text-fg group-hover:text-primary', t.awaitingStaff && 'font-medium')}>{t.subject}</span>
                    </span>
                    <span className="mt-0.5 block text-xs wrap-anywhere text-subtle">
                      {t.requester.name}
                      {t.requester.company ? ` · ${t.requester.company}` : ''} · {t.requester.email}
                    </span>
                  </Link>
                  {t.incident ? (
                    <span className="mt-1.5 block">
                      <IncidentBadge incident={t.incident} />
                    </span>
                  ) : null}
                  {/* Narrower screens: the hidden columns move under the subject. */}
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-subtle min-[1400px]:hidden">
                    {t.sla ? <SlaChip badge={t.sla} className="md:hidden" /> : null}
                    <span className="contents xl:hidden">
                      <Pill tone={statusTone[t.status]}>{statusLabel(t.status)}</Pill>
                      <Pill tone={priorityTone[t.priority]}>{priorityLabel(t.priority)}</Pill>
                      <span>{t.category}</span>
                    </span>
                    <span>{t.assignee ? `Petugas: ${t.assignee}` : 'Belum ditugaskan'}</span>
                    <time dateTime={t.activity.iso} title={t.activity.exact} className="sm:hidden">
                      · {t.activity.relative}
                    </time>
                  </span>
                </td>
                <td className="hidden min-w-28 text-muted xl:table-cell">{t.category}</td>
                <td className="hidden xl:table-cell">
                  <span className="flex flex-col items-start gap-1.5">
                    <Pill tone={statusTone[t.status]}>{statusLabel(t.status)}</Pill>
                    {t.sla ? <SlaChip badge={t.sla} /> : null}
                  </span>
                </td>
                <td className="hidden xl:table-cell">
                  <Pill tone={priorityTone[t.priority]}>{priorityLabel(t.priority)}</Pill>
                </td>
                <td className="hidden min-w-24 text-muted min-[1400px]:table-cell">{t.assignee ?? <span className="text-subtle">—</span>}</td>
                <td className="hidden md:table-cell xl:hidden">{t.sla ? <SlaChip badge={t.sla} /> : <span className="text-subtle">—</span>}</td>
                <td className="hidden text-right whitespace-nowrap text-muted sm:table-cell">
                  <time dateTime={t.activity.iso} title={t.activity.exact}>
                    {t.activity.relative}
                  </time>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
