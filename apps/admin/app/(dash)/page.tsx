import { addDays, change, wibDay } from '@df18/analytics'
import { quickStats } from '@df18/analytics/queries'
import { can } from '@df18/auth/permissions'
import { getDashboardSummary } from '@df18/db/admin'
import { cn } from '@df18/ui/lib/cn'
import { staffScope, ticketCounts } from '@df18/ticketing/queries'
import { ArrowDownRight, ArrowRight, ArrowUpRight, FileText, Inbox, LifeBuoy, MailWarning, Newspaper, Rss } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardHeader, PageHeader, Pill } from '@/components/ui/card'
import { requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Dashboard' }

const int = new Intl.NumberFormat('id-ID')
const pct = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1, signDisplay: 'never' })

/** Visitors now vs. the comparison period: arrow + relative change, or a neutral note. */
function VisitorChange({ current, previous, versus }: { current: number; previous: number; versus: string }) {
  const c = change(current, previous)
  if (c === null) return <span className="text-xs text-subtle">Belum ada pembanding ({versus})</span>
  const dir = c > 0.0005 ? 'up' : c < -0.0005 ? 'down' : 'flat'
  const Icon = dir === 'up' ? ArrowUpRight : dir === 'down' ? ArrowDownRight : ArrowRight
  return (
    <span className="flex flex-wrap items-center gap-x-1.5 text-xs">
      <span className={cn('inline-flex items-center gap-0.5 font-medium', dir === 'up' ? 'text-success' : dir === 'down' ? 'text-danger' : 'text-muted')}>
        <Icon className="size-3.5" aria-hidden />
        <span className="sr-only">{dir === 'up' ? 'naik' : dir === 'down' ? 'turun' : 'tetap'}</span>
        {dir === 'flat' ? '0 %' : `${pct.format(c * 100)} %`}
      </span>
      <span className="text-subtle">
        {versus} ({int.format(previous)})
      </span>
    </span>
  )
}

export default async function DashboardPage(props: PageProps<'/'>) {
  const staff = await requireStaff()
  const { denied } = await props.searchParams
  const s = await getDashboardSummary()
  const scope = can(staff.role, { ticket: ['read'] }) ? await staffScope(staff) : null
  const hasTickets = scope ? scope.all || scope.categoryIds.length > 0 : false
  const tickets = scope && hasTickets ? await ticketCounts(scope, staff.id) : null
  // Today vs. the same weekday last week; last 7 days vs. the 7 days before.
  const today = wibDay(new Date())
  const visitors = can(staff.role, { analytics: ['read'] }) ? await Promise.all([quickStats(today), quickStats(addDays(today, -7))]) : null
  const stats = [
    { label: 'Pesan baru', value: s.counts.newInquiries, hint: `${s.counts.inquiries30d} dalam 30 hari`, icon: Inbox, href: '/inbox', show: can(staff.role, { inbox: ['read'] }) },
    { label: 'Halaman terbit', value: s.counts.pages, hint: `${s.counts.drafts} draf · ${s.counts.scheduled} terjadwal`, icon: FileText, href: '/pages', show: can(staff.role, { content: ['read'] }) },
    { label: 'Artikel terbit', value: s.counts.posts, hint: 'Newsroom', icon: Newspaper, href: '/posts', show: can(staff.role, { content: ['read'] }) },
    { label: 'Item threat feed', value: s.counts.feedItems, hint: `${s.feedSources.length} sumber`, icon: Rss, href: '/collections/feeds', show: can(staff.role, { settings: ['read'] }) },
  ].filter((x) => x.show)

  return (
    <>
      <PageHeader title={`Halo, ${staff.name.split(' ')[0]}`} description="Ringkasan aktivitas situs DF18." />
      {denied ? (
        <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
          Anda tidak memiliki izin untuk membuka halaman tersebut.
        </p>
      ) : null}
      {s.counts.failedEmails ? (
        <p className="flex items-center gap-2 rounded-xl border border-power/40 bg-power/10 px-4 py-3 text-sm">
          <MailWarning className="size-4 text-power" aria-hidden />
          {s.counts.failedEmails} email gagal terkirim setelah beberapa percobaan. Periksa konfigurasi SMTP.
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, href }) => (
          <Link key={label} href={href} className="rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-line-strong">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted">{label}</p>
              <Icon className="size-4 text-primary" aria-hidden />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-subtle">{hint}</p>
          </Link>
        ))}
      </div>
      {visitors ? (
        <Card>
          <CardHeader
            title="Pengunjung"
            description="Situs publik dan CSIRT, semua bahasa. Diperbarui sekitar setiap 5 menit."
            actions={<Link href="/analytics" className="text-sm text-primary">Buka statistik</Link>}
          />
          <div className="grid gap-px overflow-hidden rounded-b-2xl bg-line sm:grid-cols-2">
            {[
              { label: 'Hari ini', now: visitors[0].today, before: visitors[1].today, versus: 'vs hari yang sama minggu lalu', href: '/analytics?period=today' },
              { label: '7 hari terakhir', now: visitors[0].week, before: visitors[1].week, versus: 'vs 7 hari sebelumnya', href: '/analytics' },
            ].map((v) => (
              <Link key={v.label} href={v.href} className="flex items-center justify-between gap-4 bg-surface px-5 py-4 transition-colors hover:bg-surface-2">
                <span className="flex flex-col gap-1">
                  <span className="text-sm text-muted">{v.label}</span>
                  <VisitorChange current={v.now.visitors} previous={v.before.visitors} versus={v.versus} />
                  <span className="text-xs text-subtle">{int.format(v.now.pageviews)} tampilan halaman</span>
                </span>
                <span className="text-right">
                  <span className="block font-display text-3xl font-semibold">{int.format(v.now.visitors)}</span>
                  <span className="block text-xs text-subtle">pengunjung</span>
                </span>
              </Link>
            ))}
          </div>
        </Card>
      ) : null}
      {scope ? (
        <Card>
          <CardHeader
            title="Tiket support"
            description={scope.all ? 'Semua kategori.' : hasTickets ? `${scope.categoryIds.length} kategori yang Anda tangani.` : undefined}
            actions={<Link href="/tickets" className="text-sm text-primary">Buka antrean</Link>}
          />
          {tickets ? (
            <div className="grid gap-px overflow-hidden rounded-b-2xl bg-line sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Aktif', value: tickets.active, hint: `${tickets.mine} milik Anda`, href: '/tickets' },
                { label: 'Belum ditugaskan', value: tickets.unassigned, hint: 'Perlu diambil petugas', href: '/tickets?assignee=unassigned' },
                { label: 'Menunggu balasan', value: tickets.awaiting, hint: 'Pelanggan menunggu jawaban', href: '/tickets?awaiting=1' },
                {
                  label: 'SLA terlewati',
                  value: tickets.breached,
                  hint: tickets.atRisk ? `${tickets.atRisk} lagi berisiko` : 'Tenggat respons/penyelesaian lewat',
                  href: '/tickets?sla=breached',
                  alert: tickets.breached > 0,
                },
              ].map((t) => (
                <Link key={t.label} href={t.href} className="flex items-center justify-between gap-4 bg-surface px-5 py-4 transition-colors hover:bg-surface-2">
                  <span>
                    <span className={cn('block text-sm', 'alert' in t && t.alert ? 'text-danger' : 'text-muted')}>{t.label}</span>
                    <span className="block text-xs text-subtle">{t.hint}</span>
                  </span>
                  <span className={cn('font-display text-3xl font-semibold', 'alert' in t && t.alert && 'text-danger')}>{t.value}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="flex items-center gap-2 px-5 py-4 text-sm text-muted">
              <LifeBuoy className="size-4 text-subtle" aria-hidden />
              Anda belum ditambahkan ke kategori tiket mana pun. Minta admin menambahkan Anda di Kategori Tiket.
            </p>
          )}
        </Card>
      ) : null}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {can(staff.role, { inbox: ['read'] }) ? (
          <Card>
            <CardHeader title="Pesan terbaru" actions={<Link href="/inbox" className="text-sm text-primary">Lihat semua</Link>} />
            <ul className="divide-y divide-line">
              {s.recentInquiries.length ? (
                s.recentInquiries.map((q) => (
                  <li key={q.id}>
                    <Link href={`/inbox/${q.id}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-surface-2">
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{String(q.name)}</span>
                        <span className="block truncate text-xs text-subtle">{String(q.email)} · {formatDateTime(String(q.createdAt))}</span>
                      </span>
                      <Pill tone={q.status === 'new' ? 'primary' : 'neutral'}>{String(q.status)}</Pill>
                    </Link>
                  </li>
                ))
              ) : (
                <li className="px-5 py-8 text-center text-sm text-muted">Belum ada pesan.</li>
              )}
            </ul>
          </Card>
        ) : null}
        {can(staff.role, { settings: ['read'] }) ? (
          <Card>
            <CardHeader title="Status threat feed" />
            <ul className="divide-y divide-line">
              {s.feedSources.map((f) => (
                <li key={f.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate">{String(f.name)}</span>
                    <span className="block text-xs text-subtle">
                      {f.lastFetchedAt ? `Diambil ${formatDateTime(String(f.lastFetchedAt))}` : 'Belum pernah diambil'}
                    </span>
                  </span>
                  <Pill tone={f.lastStatus === 'error' ? 'danger' : f.active ? 'success' : 'neutral'}>
                    {f.active ? String(f.lastStatus ?? 'baru') : 'nonaktif'}
                  </Pill>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </>
  )
}
