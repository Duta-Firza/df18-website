import { buttonVariants } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { formatDuration, priorityLabel, statusLabel } from '@df18/ticketing'
import { listCategories, staffScope } from '@df18/ticketing/queries'
import { ticketReport } from '@df18/ticketing/reports'
import { Download, Star } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { BarList, DailyChart, SlaBar } from '@/components/tickets/report-charts'
import { Card, CardHeader, EmptyState, PageHeader, tableClass } from '@/components/ui/card'
import { Input } from '@/components/ui/field'
import { requireStaff } from '@/lib/auth'
import { formatDate } from '@/lib/format'
import { parseReportPeriod, periodPresets } from '@/lib/report-period'

export const metadata: Metadata = { title: 'Laporan Support' }

const minutes = (m: number | null) => (m === null ? '—' : formatDuration(m * 60_000))
const percent = (v: number | null) => (v === null ? '—' : `${v.toLocaleString('id-ID')} %`)

function Kpi({ label, value, hint, href, tone }: { label: string; value: ReactNode; hint?: string; href?: string; tone?: 'danger' }) {
  const body = (
    <>
      <span className="block text-sm text-muted">{label}</span>
      <span className={cn('mt-2 block font-display text-3xl font-semibold', tone === 'danger' && 'text-danger')}>{value}</span>
      {hint ? <span className="mt-1 block text-xs text-subtle">{hint}</span> : null}
    </>
  )
  const className = 'rounded-2xl border border-line bg-surface p-4 sm:p-5'
  return href ? (
    <Link href={href} className={cn(className, 'transition-colors hover:border-line-strong')}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}

function Stats({ title, stats }: { title: string; stats: { count: number; medianMinutes: number | null; avgMinutes: number | null; p90Minutes: number | null } }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium text-fg">
        {title} <span className="font-normal text-subtle">· {stats.count} tiket</span>
      </p>
      <dl className="grid grid-cols-3 gap-2">
        {(
          [
            ['Median', stats.medianMinutes],
            ['Rata-rata', stats.avgMinutes],
            ['P90', stats.p90Minutes],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="rounded-lg border border-line bg-bg px-3 py-2">
            <dt className="text-xs text-subtle">{k}</dt>
            <dd className="font-mono text-sm text-fg">{minutes(v)}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default async function TicketReportsPage(props: PageProps<'/tickets/reports'>) {
  const staff = await requireStaff({ ticket: ['read'] })
  const scope = await staffScope(staff)
  if (!scope.all && !scope.categoryIds.length) {
    return (
      <>
        <PageHeader title="Laporan Support" />
        <EmptyState
          title="Anda belum menangani kategori tiket mana pun."
          description="Laporan hanya mencakup kategori yang Anda tangani. Minta admin menambahkan Anda sebagai agen di Support → Kategori Tiket."
        />
      </>
    )
  }

  const { period, error } = parseReportPeriod(await props.searchParams)
  const [report, categories] = await Promise.all([ticketReport(scope, { from: period.from, to: period.to }), listCategories()])
  const scoped = categories.filter((c) => scope.all || scope.categoryIds.includes(c.id))
  const { totals, sla, csat } = report
  const exportHref = `/api/tickets/export?${new URLSearchParams({ from: period.fromDate, to: period.toDate })}`
  const rangeText = `${formatDate(`${period.fromDate}T00:00:00+07:00`)} – ${formatDate(`${period.toDate}T00:00:00+07:00`)}`

  return (
    <>
      <PageHeader
        title="Laporan Support"
        description={
          scope.all ? 'Semua kategori tiket.' : `Hanya kategori yang Anda tangani: ${scoped.map((c) => c.name.id).join(', ')}.`
        }
        actions={
          <a href={exportHref} download className={buttonVariants({ size: 'sm', variant: 'secondary' })}>
            <Download aria-hidden /> Ekspor CSV
          </a>
        }
      />

      <section aria-label="Periode" className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-2">
          <nav aria-label="Periode cepat" className="flex flex-wrap gap-2">
            {periodPresets.map((d) => {
              const active = period.preset === d
              return (
                <Link
                  key={d}
                  href={d === 30 ? '/tickets/reports' : `/tickets/reports?period=${d}`}
                  aria-current={active ? 'page' : undefined}
                  className={cn('rounded-lg border px-3 py-1.5 text-sm', active ? 'border-primary bg-primary/10 text-fg' : 'border-line text-muted hover:text-fg')}
                >
                  {d} hari
                </Link>
              )
            })}
          </nav>
          <p className="text-xs text-subtle">
            {rangeText} · {period.days} hari (WIB). Backlog, belum ditugaskan, dan SLA terlewati adalah kondisi saat ini.
          </p>
        </div>
        <form method="get" action="/tickets/reports" className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs text-subtle">
            Dari
            <Input type="date" name="from" defaultValue={period.preset ? '' : period.fromDate} required className="w-auto" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-subtle">
            Sampai
            <Input type="date" name="to" defaultValue={period.preset ? '' : period.toDate} required className="w-auto" />
          </label>
          <button type="submit" className={buttonVariants({ size: 'sm', variant: period.preset ? 'secondary' : 'primary', className: 'h-[38px]' })}>
            Terapkan
          </button>
        </form>
      </section>
      {error ? (
        <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm">
          {error} Menampilkan 30 hari terakhir.
        </p>
      ) : null}

      <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Tiket dibuat" value={totals.created} hint="Dalam periode" />
        <Kpi label="Diselesaikan" value={totals.resolved} hint="Dalam periode" />
        <Kpi label="Backlog aktif" value={totals.backlog} hint={`${totals.awaiting} menunggu balasan staf`} href="/tickets" />
        <Kpi label="Belum ditugaskan" value={totals.unassigned} hint="Saat ini" href="/tickets?assignee=unassigned" />
        <Kpi label="SLA terlewati" value={totals.breachedActive} hint="Tiket aktif saat ini" href="/tickets?sla=breached" tone={totals.breachedActive ? 'danger' : undefined} />
        <Kpi
          label="Kepuasan (CSAT)"
          value={
            csat.average === null ? (
              '—'
            ) : (
              <span className="inline-flex items-baseline gap-1">
                {csat.average.toLocaleString('id-ID')}
                <span className="text-base text-subtle">/5</span>
              </span>
            )
          }
          hint={`${csat.count} penilaian`}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="Kepatuhan SLA" description="Tiket yang dibuat dalam periode. Kepatuhan = tepat waktu ÷ (tepat waktu + terlambat)." />
          <div className="flex flex-col gap-6 p-5">
            {(
              [
                ['Respons pertama', sla.firstResponse],
                ['Penyelesaian', sla.resolution],
              ] as const
            ).map(([label, t]) => (
              <div key={label} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-fg">{label}</p>
                  <p className={cn('font-display text-2xl font-semibold', t.compliance !== null && t.compliance < 90 && 'text-danger')}>{percent(t.compliance)}</p>
                </div>
                <SlaBar met={t.met} late={t.late} open={t.open} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="Waktu penanganan" description="Waktu kalender sejak tiket dibuat (bukan jam kerja)." />
          <div className="flex flex-col gap-6 p-5">
            <Stats title="Respons pertama" stats={report.firstResponse} />
            <Stats title="Penyelesaian" stats={report.resolution} />
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Tiket dibuat vs diselesaikan" />
        <div className="p-5">
          <DailyChart daily={report.daily} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Backlog per status" description="Tiket aktif saat ini." />
          <div className="p-5">
            <BarList
              label="Backlog per status"
              items={report.backlogByStatus.map((s) => ({ label: statusLabel(s.status), value: s.count, href: `/tickets?status=${s.status}` }))}
            />
          </div>
        </Card>
        <Card>
          <CardHeader title="Backlog per prioritas" description="Tiket aktif saat ini." />
          <div className="p-5">
            <BarList
              label="Backlog per prioritas"
              items={report.byPriority.map((p) => ({ label: priorityLabel(p.priority), value: p.backlog, href: `/tickets?priority=${p.priority}` }))}
            />
            <p className="mt-4 text-xs text-subtle">
              Dibuat dalam periode: {report.byPriority.map((p) => `${priorityLabel(p.priority)} ${p.created}`).join(' · ')}
            </p>
          </div>
        </Card>
        <Card>
          <CardHeader title="Distribusi CSAT" description={`${csat.count} penilaian dari tiket dalam periode.`} />
          <div className="p-5">
            <BarList label="Distribusi nilai CSAT" items={([5, 4, 3, 2, 1] as const).map((r) => ({ label: `${r} bintang`, value: csat.distribution[r] }))} />
            {csat.average !== null ? (
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-subtle">
                <Star className="size-3.5 fill-power text-power" aria-hidden /> Rata-rata {csat.average.toLocaleString('id-ID')} dari 5
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="relative overflow-x-auto">
          <CardHeader title="Per kategori" />
          <table className={tableClass}>
            <thead>
              <tr>
                <th>Kategori</th>
                <th className="text-right">Dibuat</th>
                <th className="text-right">Backlog</th>
              </tr>
            </thead>
            <tbody>
              {report.byCategory.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/tickets?category=${c.id}`} className="text-fg hover:text-primary">
                      {c.name.id}
                    </Link>
                  </td>
                  <td className="text-right font-mono tabular-nums">{c.created}</td>
                  <td className="text-right font-mono tabular-nums">{c.backlog}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card className="relative overflow-x-auto">
          <CardHeader title="Beban kerja petugas" description="Backlog saat ini; diselesaikan, balasan, dan respons pertama dalam periode." />
          {report.agents.length ? (
            <table className={tableClass}>
              <thead>
                <tr>
                  <th>Petugas</th>
                  <th className="text-right">Backlog</th>
                  <th className="text-right">Selesai</th>
                  <th className="text-right">Balasan</th>
                  <th className="text-right">Respons pertama (rata-rata)</th>
                </tr>
              </thead>
              <tbody>
                {report.agents.map((a) => (
                  <tr key={a.id}>
                    <td className="min-w-32">
                      <Link href={`/tickets?assignee=${a.id}`} className="text-fg hover:text-primary">
                        {a.name}
                        {a.id === staff.id ? ' (Anda)' : ''}
                      </Link>
                    </td>
                    <td className="text-right font-mono tabular-nums">{a.backlog}</td>
                    <td className="text-right font-mono tabular-nums">{a.resolved}</td>
                    <td className="text-right font-mono tabular-nums">{a.replies}</td>
                    <td className="text-right font-mono whitespace-nowrap">{minutes(a.firstResponse)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="px-5 py-6 text-sm text-subtle">Belum ada tiket yang ditugaskan atau dibalas dalam periode ini.</p>
          )}
        </Card>
      </div>
    </>
  )
}
