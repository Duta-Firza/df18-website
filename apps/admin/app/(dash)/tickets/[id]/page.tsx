import { can, roleLabels, type StaffRole } from '@df18/auth/permissions'
import { priorityLabel, statusLabel } from '@df18/ticketing'
import { assignableStaff, getStaffTicket, inScope, listCannedResponses, listCategories, requesterTickets, staffScope } from '@df18/ticketing/queries'
import { calendarOf, getSupportSettings } from '@df18/ticketing/settings'
import { ArrowLeft, Building2, Mail, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { TicketComposer } from '@/components/tickets/composer'
import { CopyButton } from '@/components/tickets/copy-button'
import { IncidentPanel, TlpRedBanner } from '@/components/tickets/incident-panel'
import { channelLabel, localeLabel, priorityTone, statusTone } from '@/components/tickets/labels'
import { TicketProperties } from '@/components/tickets/properties'
import { RevokeLinksButton } from '@/components/tickets/revoke-links'
import { CsatCard, SlaPanel } from '@/components/tickets/sla-panel'
import { SubjectEditor } from '@/components/tickets/subject-editor'
import { TicketThread } from '@/components/tickets/thread'
import { Card, CardHeader, Pill } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime, formatRelative } from '@/lib/format'

const load = cache(async (id: string) => {
  const staff = await requireStaff({ ticket: ['read'] })
  const scope = await staffScope(staff)
  return { staff, scope, ticket: await getStaffTicket(scope, id) }
})

export async function generateMetadata(props: PageProps<'/tickets/[id]'>): Promise<Metadata> {
  const { ticket } = await load((await props.params).id)
  return { title: ticket ? `#${ticket.number} ${ticket.subject}` : 'Tiket' }
}

export default async function TicketPage(props: PageProps<'/tickets/[id]'>) {
  const { id } = await props.params
  const { staff, scope, ticket } = await load(id)
  if (!ticket) notFound()

  const canWrite = can(staff.role, { ticket: ['write'] })
  const canAssign = can(staff.role, { ticket: ['assign'] })
  const [categories, staffForCategory, canned, others, settings] = await Promise.all([
    listCategories(),
    assignableStaff(ticket.categoryId),
    canWrite ? listCannedResponses({ activeOnly: true, categoryId: ticket.categoryId }) : [],
    requesterTickets(scope, ticket.requester.email, ticket.id),
    getSupportSettings(),
  ])

  const categoryOptions = categories
    .filter((c) => inScope(scope, c.id) && (c.active || c.id === ticket.categoryId))
    .map((c) => ({ value: c.id, label: `${c.name.id}${c.visibility === 'restricted' ? ' (terbatas)' : ''}${c.active ? '' : ' (nonaktif)'}` }))
  const label = (m: { id: string; name: string; role?: string }) =>
    `${m.name}${m.id === staff.id ? ' (Anda)' : ''}${m.role && m.role !== 'agent' ? ` · ${roleLabels[m.role as StaffRole]?.id ?? m.role}` : ''}`
  const current = ticket.assignee
  // Without ticket:assign an agent can take the ticket or let go of it, nothing else.
  const assigneeOptions = canAssign
    ? [
        { value: '', label: '— Belum ditugaskan —' },
        ...staffForCategory.map((m) => ({ value: m.id, label: label(m) })),
        ...(current && !staffForCategory.some((m) => m.id === current.id) ? [{ value: current.id, label: `${current.name} (tidak lagi di kategori ini)` }] : []),
      ]
    : [
        ...(!current || current.id === staff.id ? [{ value: '', label: '— Belum ditugaskan —' }] : [{ value: current.id, label: current.name }]),
        { value: staff.id, label: `${staff.name} (Anda)` },
      ].filter((o, i, all) => all.findIndex((x) => x.value === o.value) === i)

  const times: [string, string | undefined][] = [
    ['Dibuat', ticket.createdAt],
    ['Respons pertama', ticket.firstResponseAt],
    ['Balasan staf terakhir', ticket.lastStaffReplyAt],
    ['Aktivitas pelanggan terakhir', ticket.lastCustomerActivityAt],
    ['Selesai', ticket.resolvedAt],
    ['Ditutup', ticket.closedAt],
  ]
  const initial = {
    status: ticket.status,
    priority: ticket.priority,
    categoryId: ticket.categoryId,
    assigneeId: ticket.assignee?.id ?? '',
  }

  return (
    <>
      <div className="flex flex-col gap-3 border-b border-line pb-6">
        <Link href="/tickets" className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-fg">
          <ArrowLeft className="size-4" aria-hidden /> Tiket
        </Link>
        <SubjectEditor key={ticket.subject} ticketId={ticket.id} subject={ticket.subject} editable={canWrite} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
          <span className="font-mono text-fg">#{ticket.number}</span>
          <span className="inline-flex items-center gap-1 font-mono text-xs">
            {ticket.trackingId}
            <CopyButton value={ticket.trackingId} label="Salin ID pelacakan" message="ID pelacakan disalin." />
          </span>
          <Pill tone={statusTone[ticket.status]}>{statusLabel(ticket.status)}</Pill>
          <Pill tone={priorityTone[ticket.priority]}>{priorityLabel(ticket.priority)}</Pill>
          {ticket.awaitingStaff ? <Pill tone="primary">Menunggu balasan staf</Pill> : null}
          <span className="text-xs">
            {ticket.categoryName.id} · Kanal {channelLabel[ticket.channel]} · {localeLabel[ticket.locale]}
          </span>
        </div>
        {ticket.incidentDetails?.tlp === 'red' ? <TlpRedBanner /> : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-4">
          {ticket.incidentDetails ? <IncidentPanel details={ticket.incidentDetails} /> : null}
          <TicketThread messages={ticket.messages} requesterEmail={ticket.requester.email} />
          {canWrite ? <TicketComposer ticketId={ticket.id} locale={ticket.locale} canned={canned} /> : null}
        </div>

        <aside className="flex flex-col gap-4" aria-label="Detail tiket">
          <TicketProperties
            key={JSON.stringify(initial)}
            ticketId={ticket.id}
            initial={initial}
            categories={categoryOptions}
            assignees={assigneeOptions}
            meId={staff.id}
            canWrite={canWrite}
          />

          <SlaPanel sla={ticket.sla} calendar={calendarOf(settings)} status={ticket.status} warnPercent={settings.warnPercent} />
          {ticket.csat ? <CsatCard csat={ticket.csat} /> : null}

          <Card className="p-5">
            <p className="font-mono text-[11px] tracking-wider text-subtle uppercase">Pemohon</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="min-w-0 truncate font-medium text-fg">{ticket.requester.name}</p>
              <Pill tone={ticket.requester.customerId ? 'success' : 'neutral'}>{ticket.requester.customerId ? 'Akun terdaftar' : 'Tamu'}</Pill>
            </div>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-subtle" aria-hidden />
                <a href={`mailto:${ticket.requester.email}`} className="min-w-0 truncate text-primary hover:underline">
                  {ticket.requester.email}
                </a>
              </li>
              {ticket.requester.company ? (
                <li className="flex items-center gap-2 text-muted">
                  <Building2 className="size-4 shrink-0 text-subtle" aria-hidden />
                  <span className="min-w-0 truncate">{ticket.requester.company}</span>
                </li>
              ) : null}
              {ticket.requester.phone ? (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 shrink-0 text-subtle" aria-hidden />
                  <a href={`tel:${ticket.requester.phone.replace(/[^\d+]/g, '')}`} className="text-muted hover:text-fg">
                    {ticket.requester.phone}
                  </a>
                </li>
              ) : null}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Tiket lain dari pemohon" />
            {others.length ? (
              <ul className="divide-y divide-line">
                {others.map((t) => (
                  <li key={t.id}>
                    <Link href={`/tickets/${t.id}`} className="flex flex-col gap-1 px-5 py-3 hover:bg-surface-2">
                      <span className="truncate text-sm">
                        <span className="font-mono text-xs text-subtle">#{t.number}</span> {t.subject}
                      </span>
                      <span className="flex items-center gap-2">
                        <Pill tone={statusTone[t.status]}>{statusLabel(t.status)}</Pill>
                        <span className="text-xs text-subtle">{formatRelative(t.createdAt)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-sm text-subtle">Tidak ada tiket lain{scope.all ? '' : ' di kategori Anda'}.</p>
            )}
          </Card>

          <Card className="p-5">
            <dl className="flex flex-col gap-3 text-sm">
              {times.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-subtle">{k}</dt>
                  <dd className="text-right text-fg">
                    {v ? (
                      <time dateTime={v} title={formatRelative(v)}>
                        {formatDateTime(v)}
                      </time>
                    ) : (
                      '—'
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Card>

          {canWrite ? (
            <Card className="flex flex-col gap-2 p-5">
              <RevokeLinksButton ticketId={ticket.id} trackingId={ticket.trackingId} />
              <p className="text-xs text-subtle">Untuk email yang terlanjur diteruskan ke pihak lain. Balasan berikutnya memuat tautan baru.</p>
            </Card>
          ) : null}
        </aside>
      </div>
    </>
  )
}
