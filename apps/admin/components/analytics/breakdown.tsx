import { dimLabels, type BreakdownDim, type BreakdownRow } from '@df18/analytics'
import { cn } from '@df18/ui/lib/cn'
import { Download, List } from 'lucide-react'
import Link from 'next/link'
import { ShareBar } from '@/components/charts/sparkline'
import { Card } from '@/components/ui/card'
import { analyticsExportHref, analyticsHref, tabGroups, type AnalyticsQuery, type TabGroup } from '@/lib/analytics-query'
import { fmtDuration, fmtInt, fmtRate, keyHint, keyLabel } from './format'

/** Breakdown tables: top 10 per tab on the dashboard, up to 500 rows in "Lihat semua". */

type Column = {
  label: string
  value: (r: BreakdownRow) => string
  /** Shown in the dashboard card (otherwise only in "Lihat semua"). */
  card?: boolean
  /** Hidden on narrow screens in the card. */
  wide?: boolean
  title?: string
}

const visitors: Column = { label: 'Pengunjung', value: (r) => fmtInt(r.visitors), card: true, title: 'Jumlah pengunjung unik harian' }
const visits: Column = { label: 'Kunjungan', value: (r) => fmtInt(r.visits), card: true }
const bounce: Column = { label: 'Bounce', value: (r) => fmtRate(r.bounceRate), card: true, wide: true, title: 'Bounce rate' }
const visitDuration: Column = { label: 'Durasi rata-rata', value: (r) => fmtDuration(r.avgDurationMs), title: 'Durasi kunjungan rata-rata' }
const visitPageviews: Column = { label: 'Tampilan', value: (r) => fmtInt(r.pageviews), title: 'Tampilan halaman dalam kunjungan ini' }
const attribution = { primary: (r: BreakdownRow) => r.visits, columns: [visits, visitors, bounce, visitPageviews, visitDuration] }

export const dimTable: Record<BreakdownDim, { primary: (r: BreakdownRow) => number; columns: Column[]; empty: string }> = {
  page: {
    primary: (r) => r.pageviews,
    columns: [
      { label: 'Tampilan', value: (r) => fmtInt(r.pageviews), card: true, title: 'Tampilan halaman' },
      visitors,
      { label: 'Waktu di halaman', value: (r) => fmtDuration(r.avgDurationMs), card: true, wide: true, title: 'Waktu aktif rata-rata per tampilan' },
    ],
    empty: 'Belum ada tampilan halaman pada periode ini.',
  },
  entry: {
    primary: (r) => r.entries,
    columns: [
      { label: 'Masuk', value: (r) => fmtInt(r.entries), card: true, title: 'Kunjungan yang dimulai di halaman ini' },
      { label: 'Bounce', value: (r) => fmtRate(r.bounceRate), card: true, title: 'Bounce rate kunjungan yang masuk di halaman ini' },
    ],
    empty: 'Belum ada kunjungan pada periode ini.',
  },
  referrer: { ...attribution, empty: 'Belum ada kunjungan pada periode ini.' },
  utm_source: { ...attribution, empty: 'Belum ada kunjungan dengan tag utm_source.' },
  utm_medium: { ...attribution, empty: 'Belum ada kunjungan dengan tag utm_medium.' },
  utm_campaign: { ...attribution, empty: 'Belum ada kunjungan dengan tag utm_campaign.' },
  country: { ...attribution, empty: 'Belum ada kunjungan pada periode ini.' },
  device: { ...attribution, empty: 'Belum ada kunjungan pada periode ini.' },
  browser: { ...attribution, empty: 'Belum ada kunjungan pada periode ini.' },
  os: { ...attribution, empty: 'Belum ada kunjungan pada periode ini.' },
  event: {
    primary: (r) => r.events,
    columns: [
      { label: 'Jumlah', value: (r) => fmtInt(r.events), card: true, title: 'Jumlah event' },
      visitors,
    ],
    empty: 'Belum ada event khusus. Event dikirim lewat atribut data-analytics="nama" pada tombol/tautan atau window.df18a(…).',
  },
  outbound: {
    primary: (r) => r.events,
    columns: [
      { label: 'Klik', value: (r) => fmtInt(r.events), card: true, title: 'Jumlah klik' },
      visitors,
    ],
    empty: 'Belum ada klik ke situs lain pada periode ini.',
  },
}

/** Short tab labels. */
const tabLabels: Partial<Record<BreakdownDim, string>> = { page: 'Halaman', entry: 'Halaman masuk', os: 'Sistem operasi' }
const tabLabel = (dim: BreakdownDim) => tabLabels[dim] ?? dimLabels[dim]

function KeyCell({ dim, row, max, value }: { dim: BreakdownDim; row: BreakdownRow; max: number; value: number }) {
  const label = keyLabel(dim, row.key)
  const hint = keyHint(dim, row.key)
  return (
    <td className="relative w-full max-w-0">
      <ShareBar value={value} max={max} />
      <span className="relative flex min-w-0 items-baseline gap-2 px-2">
        <span className={cn('truncate text-fg', (dim === 'page' || dim === 'entry' || dim === 'outbound') && 'font-mono text-[13px]')} title={label}>
          {label}
        </span>
        {hint ? <span className="shrink-0 font-mono text-[10px] text-subtle">{hint}</span> : null}
      </span>
    </td>
  )
}

const thClass = 'px-2 py-2 text-right font-mono text-[11px] font-medium tracking-wider whitespace-nowrap text-subtle uppercase'

/** Dashboard card: tabs of one breakdown group, top 10 rows, "Lihat semua" and CSV links. */
export function BreakdownCard({
  title,
  group,
  query,
  data,
}: {
  title: string
  group: TabGroup
  query: AnalyticsQuery
  data: { rows: BreakdownRow[]; total: number }
}) {
  const dim = query.tabs[group]
  const table = dimTable[dim]
  const columns = table.columns.filter((c) => c.card)
  const max = Math.max(0, ...data.rows.map(table.primary))
  return (
    <Card className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-line px-5 py-4">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {tabGroups[group].length > 1 ? (
          <nav aria-label={`Pilih tabel ${title.toLowerCase()}`} className="flex flex-wrap gap-1 self-start rounded-lg border border-line bg-bg p-0.5">
            {tabGroups[group].map((d) => (
              <Link
                key={d}
                href={analyticsHref(query, { tabs: { [group]: d } })}
                scroll={false}
                prefetch={false}
                aria-current={d === dim ? 'true' : undefined}
                className={cn('rounded-md px-3 py-1 text-xs font-medium transition-colors', d === dim ? 'bg-surface-2 text-fg' : 'text-subtle hover:text-fg')}
              >
                {tabLabel(d)}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
      {data.rows.length ? (
        <div className="px-3 py-2">
          <table className="w-full border-separate border-spacing-y-0.5 text-sm">
            <caption className="sr-only">{`${dimLabels[dim]}: ${data.rows.length} teratas dari ${data.total}`}</caption>
            <thead>
              <tr>
                <th className={cn(thClass, 'text-left')}>{dimLabels[dim]}</th>
                {columns.map((c) => (
                  <th key={c.label} className={cn(thClass, c.wide && 'hidden sm:table-cell')} title={c.title}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.key} className="h-8">
                  <KeyCell dim={dim} row={r} max={max} value={table.primary(r)} />
                  {columns.map((c) => (
                    <td key={c.label} className={cn('px-2 text-right font-mono whitespace-nowrap tabular-nums text-fg', c.wide && 'hidden sm:table-cell')}>
                      {c.value(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="flex-1 px-5 py-8 text-center text-sm text-muted">{table.empty}</p>
      )}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line px-5 py-3 text-sm">
        {data.total ? (
          <Link href={analyticsHref(query, { view: dim })} prefetch={false} className="inline-flex items-center gap-1.5 text-primary hover:underline">
            <List className="size-4" aria-hidden /> Lihat semua <span className="text-subtle">({fmtInt(data.total)})</span>
          </Link>
        ) : (
          <span className="text-subtle">0 baris</span>
        )}
        <a href={analyticsExportHref(query, dim)} download className="inline-flex items-center gap-1.5 text-muted hover:text-fg">
          <Download className="size-4" aria-hidden /> CSV
        </a>
      </div>
    </Card>
  )
}

/** "Lihat semua": every column, up to 500 rows. */
export function BreakdownTable({ dim, data }: { dim: BreakdownDim; data: { rows: BreakdownRow[]; total: number } }) {
  const table = dimTable[dim]
  const max = Math.max(0, ...data.rows.map(table.primary))
  if (!data.rows.length) return <p className="px-5 py-10 text-center text-sm text-muted">{table.empty}</p>
  return (
    <div className="overflow-x-auto px-3 py-2">
      <table className="w-full min-w-[36rem] border-separate border-spacing-y-0.5 text-sm">
        <caption className="sr-only">{`${dimLabels[dim]}: ${data.rows.length} dari ${data.total}`}</caption>
        <thead>
          <tr>
            <th className={cn(thClass, 'w-10')}>#</th>
            <th className={cn(thClass, 'text-left')}>{dimLabels[dim]}</th>
            {table.columns.map((c) => (
              <th key={c.label} className={thClass} title={c.title}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((r, i) => (
            <tr key={r.key} className="h-8">
              <td className="px-2 text-right font-mono text-xs text-subtle tabular-nums">{i + 1}</td>
              <KeyCell dim={dim} row={r} max={max} value={table.primary(r)} />
              {table.columns.map((c) => (
                <td key={c.label} className="px-2 text-right font-mono whitespace-nowrap tabular-nums text-fg">
                  {c.value(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
