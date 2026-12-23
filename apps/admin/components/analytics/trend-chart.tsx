import type { DayRange, TrendPoint } from '@df18/analytics'
import { ChartTable } from '@/components/charts/chart-table'
import { compactNumber, labelIndexes, longDate, niceTicks, shortDate, weekdayDate } from '@/components/charts/scale'
import { fmtInt, fmtRange } from './format'

/**
 * Visitors and pageviews over time as server-rendered SVG (hourly for one day, daily otherwise), with
 * the previous period as dashed lines. Hover: a crosshair band with a native tooltip per point; the
 * full numbers are in "Lihat sebagai tabel".
 */

const W = 900
const H = 250
const PAD = { top: 14, right: 14, bottom: 28, left: 42 }

type Totals = { visitors: number; pageviews: number }

const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join('')

function LineKey({ className, dashed }: { className: string; dashed?: boolean }) {
  return (
    <svg viewBox="0 0 18 6" className="h-1.5 w-[18px] shrink-0" aria-hidden>
      <line x1={1} x2={17} y1={3} y2={3} className={className} strokeWidth={2} strokeLinecap="round" strokeDasharray={dashed ? '3 3' : undefined} />
    </svg>
  )
}

export function TrendChart({
  granularity,
  points,
  previous,
  last,
  totals,
  previousTotals,
  range,
  previousRange,
}: {
  granularity: 'hour' | 'day'
  points: TrendPoint[]
  previous: TrendPoint[] | null
  /** Index of the latest point that has started (later hours of today are not drawn). */
  last: number
  totals: Totals
  previousTotals: Totals | null
  range: DayRange
  previousRange: DayRange | null
}) {
  const hourly = granularity === 'hour'
  const n = points.length
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const base = PAD.top + plotH
  const shown = points.slice(0, last + 1)
  const { top, ticks } = niceTicks(Math.max(1, ...shown.map((p) => p.pageviews), ...(previous ?? []).flatMap((p) => [p.pageviews, p.visitors])))
  const x = (i: number) => PAD.left + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW)
  const y = (v: number) => base - (v / top) * plotH
  const series = (pts: TrendPoint[], key: 'visitors' | 'pageviews') => pts.map((p, i) => [x(i), y(p[key])] as [number, number])
  const visitors = series(shown, 'visitors')
  const pageviews = series(shown, 'pageviews')
  const area = visitors.length > 1 ? `${linePath(visitors)}L${visitors[visitors.length - 1]![0]},${base}L${visitors[0]![0]},${base}Z` : null
  const labels = labelIndexes(n, hourly ? 8 : 7)
  const dots = n <= 31

  const axisLabel = (p: TrendPoint) => (hourly ? `${p.key}.00` : shortDate(p.key))
  const fullLabel = (p: TrendPoint) => (hourly ? `${p.key}.00–${p.key}.59` : weekdayDate(p.key))
  const prevLabel = (p: TrendPoint) => (hourly && previousRange ? `${longDate(previousRange.from)} ${p.key}.00` : weekdayDate(p.key))
  const tooltip = (i: number) => {
    const p = points[i]!
    const lines = [fullLabel(p) + (hourly ? ` (${longDate(range.from)})` : '')]
    if (i <= last) lines.push(`${fmtInt(p.visitors)} pengunjung · ${fmtInt(p.pageviews)} tampilan halaman · ${fmtInt(p.visits)} kunjungan`)
    else lines.push('Belum berjalan')
    const q = previous?.[i]
    if (q) lines.push(`Sebelumnya (${prevLabel(q)}): ${fmtInt(q.visitors)} pengunjung · ${fmtInt(q.pageviews)} tampilan halaman`)
    return lines.join('\n')
  }

  const peak = shown.reduce<TrendPoint | null>((best, p) => (!best || p.visitors > best.visitors ? p : best), null)
  const unit = hourly ? 'per jam' : 'per hari'
  const desc = [
    `${fmtRange(range)}, ${unit} (WIB): ${fmtInt(totals.visitors)} pengunjung dan ${fmtInt(totals.pageviews)} tampilan halaman.`,
    peak && peak.visitors ? `Tertinggi: ${fullLabel(peak)} dengan ${fmtInt(peak.visitors)} pengunjung.` : 'Belum ada kunjungan.',
    previousTotals && previousRange
      ? `Periode sebelumnya (${fmtRange(previousRange)}, garis putus-putus): ${fmtInt(previousTotals.visitors)} pengunjung dan ${fmtInt(previousTotals.pageviews)} tampilan halaman.`
      : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <LineKey className="stroke-chart-1" /> Pengunjung <span className="font-mono text-fg">{fmtInt(totals.visitors)}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <LineKey className="stroke-chart-2" /> Tampilan halaman <span className="font-mono text-fg">{fmtInt(totals.pageviews)}</span>
        </span>
        {previous ? (
          <span className="inline-flex items-center gap-2">
            <LineKey className="stroke-muted" dashed /> Periode sebelumnya
          </span>
        ) : null}
        <span className="text-xs text-subtle">{hourly ? 'Per jam, WIB' : 'Per hari, WIB'}</span>
      </figcaption>
      {/* row-reverse: on narrow screens the scroller starts at the latest point instead of the first. */}
      <div className="-mx-1 flex flex-row-reverse overflow-x-auto px-1">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[46rem]" role="img" aria-labelledby="trend-title trend-desc">
          <title id="trend-title">{`Pengunjung dan tampilan halaman ${unit}`}</title>
          <desc id="trend-desc">{desc}</desc>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-line" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-subtle font-mono text-[11px]">
                {compactNumber(t)}
              </text>
            </g>
          ))}
          {points.map((p, i) =>
            labels.has(i) ? (
              <text key={p.key} x={x(i)} y={H - 8} textAnchor={n > 1 && i === n - 1 ? 'end' : n > 1 && i === 0 ? 'start' : 'middle'} className="fill-subtle text-[11px]">
                {axisLabel(p)}
              </text>
            ) : null,
          )}
          <line x1={PAD.left} x2={W - PAD.right} y1={base} y2={base} className="stroke-line-strong" strokeWidth={1} />

          {previous ? (
            <g fill="none" strokeWidth={1.5} strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round">
              <path d={linePath(series(previous, 'pageviews'))} className="stroke-chart-2/50" />
              <path d={linePath(series(previous, 'visitors'))} className="stroke-chart-1/55" />
            </g>
          ) : null}
          {area ? <path d={area} className="fill-chart-1/10" /> : null}
          <g fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d={linePath(pageviews)} className="stroke-chart-2" />
            <path d={linePath(visitors)} className="stroke-chart-1" />
          </g>
          {dots || shown.length === 1 ? (
            <g strokeWidth={2} className="stroke-surface">
              {pageviews.map(([cx, cy], i) => (shown[i]!.pageviews ? <circle key={`p${i}`} cx={cx} cy={cy} r={3.5} className="fill-chart-2" /> : null))}
              {visitors.map(([cx, cy], i) => (shown[i]!.visitors ? <circle key={`v${i}`} cx={cx} cy={cy} r={3.5} className="fill-chart-1" /> : null))}
            </g>
          ) : null}

          {/* Hover layer on top: crosshair + tooltip per point. */}
          {points.map((p, i) => {
            const half = n === 1 ? plotW / 2 : plotW / (n - 1) / 2
            const x0 = Math.max(PAD.left, x(i) - half)
            const x1 = Math.min(W - PAD.right, x(i) + half)
            return (
              <g key={p.key} className="group">
                <title>{tooltip(i)}</title>
                <rect x={x0} y={PAD.top} width={Math.max(1, x1 - x0)} height={plotH} className="fill-transparent" />
                <line x1={x(i)} x2={x(i)} y1={PAD.top} y2={base} className="stroke-line-strong opacity-0 group-hover:opacity-100" strokeWidth={1} />
              </g>
            )
          })}
        </svg>
      </div>
      <ChartTable
        caption={`Pengunjung dan tampilan halaman ${unit}`}
        columns={[
          { label: hourly ? 'Jam (WIB)' : 'Tanggal' },
          { label: 'Pengunjung', numeric: true },
          { label: 'Kunjungan', numeric: true },
          { label: 'Tampilan halaman', numeric: true },
          ...(previous ? [{ label: 'Pengunjung (sebelumnya)', numeric: true }, { label: 'Tampilan (sebelumnya)', numeric: true }] : []),
        ]}
        rows={points.map((p, i) => ({
          key: p.key,
          cells: [
            fullLabel(p),
            i <= last ? fmtInt(p.visitors) : '—',
            i <= last ? fmtInt(p.visits) : '—',
            i <= last ? fmtInt(p.pageviews) : '—',
            ...(previous ? [fmtInt(previous[i]?.visitors ?? 0), fmtInt(previous[i]?.pageviews ?? 0)] : []),
          ],
        }))}
      />
    </figure>
  )
}
