import { can } from '@df18/auth/permissions'
import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { assignableStaff, inScope, listCategories, listStaffTickets, listTicketViews, parseQueueFilters, staffScope, ticketCounts } from '@df18/ticketing/queries'
import { incidentTypeText, tlpLabels } from '@df18/ticketing'
import { getSupportSettings } from '@df18/ticketing/settings'
import { Plus } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { QueueFilters } from '@/components/tickets/queue-filters'
import { QueueTable, type QueueRow } from '@/components/tickets/queue-table'
import { normalizeQuery, queueQuery, type QueueFilterValues } from '@/components/tickets/query'
import { SavedViews } from '@/components/tickets/saved-views'
import { slaBadge } from '@/components/tickets/sla'
import { EmptyState, PageHeader } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime, formatRelative } from '@/lib/format'

export const metadata: Metadata = { title: 'Tiket' }

const PAGE_SIZE = 25

export default async function TicketsPage(props: PageProps<'/tickets'>) {
  const staff = await requireStaff({ ticket: ['read'] })
  const scope = await staffScope(staff)
  const canWrite = can(staff.role, { ticket: ['write'] })

  if (!scope.all && !scope.categoryIds.length) {
    return (
      <>
        <PageHeader title="Tiket" description="Antrean tiket support dari portal pelanggan, email, dan tim internal." />
        <EmptyState
          title="Anda belum menangani kategori tiket mana pun."
          description="Agen hanya melihat tiket dari kategori yang mencantumkan namanya. Minta admin menambahkan Anda sebagai agen di Support → Kategori Tiket."
        />
      </>
    )
  }

  const sp = await props.searchParams
  const filters = parseQueueFilters(sp)
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1)
  const [list, counts, categories, staffList, views, settings] = await Promise.all([
    listStaffTickets(scope, staff.id, filters, { page, pageSize: PAGE_SIZE }),
    ticketCounts(scope, staff.id),
    listCategories(),
    assignableStaff(),
    listTicketViews(staff.id),
    getSupportSettings(),
  ])
  const scoped = categories.filter((c) => inScope(scope, c.id))
  const value: QueueFilterValues = {
    status: filters.status ?? 'active',
    priority: filters.priority ?? '',
    category: filters.categoryId ?? '',
    assignee: filters.assignee ?? '',
    awaiting: Boolean(filters.awaiting),
    q: filters.q ?? '',
    sla: filters.sla ?? '',
    sort: filters.sort ?? 'activity',
  }
  const query = queueQuery(value)
  const withSort = (qs: string) => {
    const s = new URLSearchParams(qs)
    if (value.sort !== 'activity') s.set('sort', value.sort)
    const out = s.toString()
    return out ? `/tickets?${out}` : '/tickets'
  }
  const bareQuery = queueQuery({ ...value, sort: 'activity' })
  const total = Object.values(counts.status).reduce((n, v) => n + (v ?? 0), 0)
  const tabs = [
    { label: 'Aktif', query: '', count: counts.active },
    { label: 'Belum ditugaskan', query: 'assignee=unassigned', count: counts.unassigned },
    { label: 'Milik saya', query: 'assignee=me', count: counts.mine },
    { label: 'Menunggu balasan', query: 'awaiting=1', count: counts.awaiting },
    { label: 'SLA terlewati', query: 'sla=breached', count: counts.breached, tone: 'danger' as const },
    { label: 'Berisiko', query: 'sla=at_risk', count: counts.atRisk, tone: 'warning' as const },
    { label: 'Semua', query: 'status=all', count: total },
  ]
  const rows: QueueRow[] = list.items.map((t) => ({
    id: t.id,
    number: t.number,
    subject: t.subject,
    status: t.status,
    priority: t.priority,
    category: t.categoryName.id,
    requester: t.requester,
    assignee: t.assignee ? (t.assignee.id === staff.id ? `${t.assignee.name} (Anda)` : t.assignee.name) : null,
    awaitingStaff: t.awaitingStaff,
    activity: { iso: t.lastActivityAt, relative: formatRelative(t.lastActivityAt), exact: formatDateTime(t.lastActivityAt) },
    sla: slaBadge(t.sla, settings.warnPercent),
    incident: t.incident ? { type: incidentTypeText(t.incident), tlp: t.incident.tlp, tlpTitle: tlpLabels[t.incident.tlp].id } : undefined,
  }))
  const staffOptions = staffList.map((m) => ({ value: m.id, label: m.id === staff.id ? `${m.name} (Anda)` : m.name }))
  const pages = Math.max(1, Math.ceil(list.total / PAGE_SIZE))
  const pageHref = (p: number) => {
    const s = new URLSearchParams(query)
    if (p > 1) s.set('page', String(p))
    const out = s.toString()
    return out ? `/tickets?${out}` : '/tickets'
  }

  return (
    <>
      <PageHeader
        title="Tiket"
        description={scope.all ? 'Semua kategori tiket support.' : `Tiket dari ${scoped.length} kategori yang Anda tangani: ${scoped.map((c) => c.name.id).join(', ')}.`}
        actions={
          canWrite ? (
            <Link href="/tickets/new" className={buttonVariants({ size: 'sm' })}>
              <Plus aria-hidden /> Tiket baru
            </Link>
          ) : null
        }
      />
      <nav aria-label="Antrean cepat" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {tabs.map((t) => {
          const active = bareQuery === t.query
          const alert = 'tone' in t && t.count > 0 ? t.tone : null
          return (
            <Link
              key={t.label}
              href={withSort(t.query)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-sm whitespace-nowrap',
                active ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg',
              )}
            >
              {t.label}
              <span
                className={cn(
                  'rounded-md px-1.5 font-mono text-[11px]',
                  alert === 'danger' ? 'bg-danger/15 text-danger' : alert === 'warning' ? 'bg-power/15 text-power' : active ? 'bg-primary/20 text-fg' : 'bg-surface-2 text-subtle',
                )}
              >
                {t.count}
              </span>
            </Link>
          )
        })}
      </nav>
      <QueueFilters
        value={value}
        categories={scoped.map((c) => ({ value: c.id, label: c.active ? c.name.id : `${c.name.id} (nonaktif)` }))}
        staff={staffOptions}
      />
      <SavedViews
        query={query}
        canShare={can(staff.role, { ticket: ['manage'] })}
        views={views.map((v) => ({
          id: v.id,
          name: v.name,
          query: v.query,
          shared: v.shared,
          removable: v.ownerId === staff.id || can(staff.role, { ticket: ['manage'] }),
          active: normalizeQuery(v.query) === query,
        }))}
      />
      {rows.length ? (
        <QueueTable rows={rows} meId={staff.id} canWrite={canWrite} canAssign={can(staff.role, { ticket: ['assign'] })} staff={staffOptions} />
      ) : (
        <EmptyState
          title={bareQuery ? 'Tidak ada tiket yang cocok.' : 'Tidak ada tiket aktif.'}
          description={bareQuery ? 'Ubah kata kunci atau filter, atau buka tab Semua.' : 'Tiket baru dari portal pelanggan akan muncul di sini.'}
        />
      )}
      {list.total > PAGE_SIZE ? (
        <div className="flex items-center justify-between text-sm text-muted">
          <span>
            Halaman {page} dari {pages} · {list.total} tiket
          </span>
          <div className="flex gap-3">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="text-primary">
                Sebelumnya
              </Link>
            ) : null}
            {page < pages ? (
              <Link href={pageHref(page + 1)} className="text-primary">
                Berikutnya
              </Link>
            ) : null}
          </div>
        </div>
      ) : list.total ? (
        <p className="text-xs text-subtle">{list.total} tiket</p>
      ) : null}
    </>
  )
}
