import { change, type Summary } from '@df18/analytics'
import { cn } from '@df18/ui/lib/cn'
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'
import { fmtDecimal, fmtDuration, fmtInt, fmtRate } from './format'

type Metric = {
  label: string
  hint: string
  current: number | null
  previous: number | null
  format: (v: number | null) => string
  /** Bounce rate: a decrease is good. */
  lowerIsBetter?: boolean
  /** Rates compare in percentage points, everything else relatively. */
  points?: boolean
}

const pct = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1, signDisplay: 'never' })

function Delta({ metric }: { metric: Metric }) {
  const { current, previous } = metric
  if (current === null || previous === null || (!metric.points && previous === 0)) {
    return <span className="text-xs text-subtle">Tidak ada pembanding</span>
  }
  const diff = metric.points ? (current - previous) * 100 : change(current, previous)!
  const threshold = metric.points ? 0.05 : 0.0005
  const dir = diff > threshold ? 'up' : diff < -threshold ? 'down' : 'flat'
  const good = dir === 'flat' ? null : (dir === 'up') !== Boolean(metric.lowerIsBetter)
  const Icon = dir === 'up' ? ArrowUpRight : dir === 'down' ? ArrowDownRight : ArrowRight
  const amount = metric.points ? `${pct.format(diff)} poin` : `${pct.format(diff * 100)} %`
  return (
    <span className="flex flex-wrap items-center gap-x-1.5 text-xs">
      <span className={cn('inline-flex items-center gap-0.5 font-medium', good === null ? 'text-muted' : good ? 'text-success' : 'text-danger')}>
        <Icon className="size-3.5" aria-hidden />
        <span className="sr-only">{dir === 'up' ? 'naik' : dir === 'down' ? 'turun' : 'tetap'}</span>
        {dir === 'flat' ? '0 %' : amount}
      </span>
      <span className="text-subtle">dari {metric.format(previous)}</span>
    </span>
  )
}

/** The six headline numbers, each with its change against the previous period (when comparing). */
export function KpiCards({ summary, previous }: { summary: Summary; previous: Summary | null }) {
  const metrics: Metric[] = [
    { label: 'Pengunjung', hint: 'Jumlah pengunjung unik harian', current: summary.visitors, previous: previous?.visitors ?? null, format: (v) => (v === null ? '—' : fmtInt(v)) },
    { label: 'Kunjungan', hint: 'Sesi dengan jeda < 30 menit', current: summary.visits, previous: previous?.visits ?? null, format: (v) => (v === null ? '—' : fmtInt(v)) },
    { label: 'Tampilan halaman', hint: 'Halaman yang dibuka', current: summary.pageviews, previous: previous?.pageviews ?? null, format: (v) => (v === null ? '—' : fmtInt(v)) },
    { label: 'Halaman per kunjungan', hint: 'Rata-rata', current: summary.viewsPerVisit, previous: previous?.viewsPerVisit ?? null, format: fmtDecimal },
    { label: 'Bounce rate', hint: '1 halaman, aktif < 10 detik', current: summary.bounceRate, previous: previous?.bounceRate ?? null, format: fmtRate, lowerIsBetter: true, points: true },
    { label: 'Durasi kunjungan rata-rata', hint: 'Waktu aktif per kunjungan', current: summary.avgVisitMs, previous: previous?.avgVisitMs ?? null, format: fmtDuration },
  ]
  return (
    <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
      {metrics.map((m) => (
        <div key={m.label} className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-4">
          <span className="text-sm leading-5 text-muted xl:min-h-10">{m.label}</span>
          <span className="font-display text-2xl font-semibold text-fg sm:text-3xl">{m.format(m.current)}</span>
          {previous ? <Delta metric={m} /> : null}
          <span className="mt-auto pt-1 text-[11px] leading-snug text-subtle">{m.hint}</span>
        </div>
      ))}
    </section>
  )
}
