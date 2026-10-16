import { cn } from '@df18/ui/lib/cn'
import Link from 'next/link'

/**
 * Report charts as server-rendered SVG: geometry in attributes, colours from Tailwind classes (no
 * inline styles under the strict CSP, no chart library). Hover uses native <title> tooltips; every
 * chart also has a table/legend with the numbers.
 */

const dayLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const longLabel = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
/** "16 Okt" for a WIB calendar date string. */
const short = (date: string) => dayLabel.format(new Date(`${date}T00:00:00Z`))
const long = (date: string) => longLabel.format(new Date(`${date}T00:00:00Z`))

/** Clean axis step (1, 2, 5, 10, 20, 50 …) for about four gridlines. */
function niceStep(max: number) {
  const raw = Math.max(1, max / 4)
  const pow = 10 ** Math.floor(Math.log10(raw))
  return ([1, 2, 5, 10] as const).map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
}

/** Column with a 4 px rounded top, square at the baseline. */
function column(x: number, w: number, base: number, h: number) {
  const r = Math.min(4, w / 2, h)
  const y = base - h
  return `M${x},${base}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${base}Z`
}

type Bucket = { start: string; end: string; created: number; resolved: number }

/** Days → buckets: daily up to 62 days, otherwise 7-day buckets from the first day. */
function bucketize(daily: { date: string; created: number; resolved: number }[]): { buckets: Bucket[]; weekly: boolean } {
  if (daily.length <= 62) return { buckets: daily.map((d) => ({ start: d.date, end: d.date, created: d.created, resolved: d.resolved })), weekly: false }
  const buckets: Bucket[] = []
  for (let i = 0; i < daily.length; i += 7) {
    const slice = daily.slice(i, i + 7)
    buckets.push({
      start: slice[0]!.date,
      end: slice[slice.length - 1]!.date,
      created: slice.reduce((n, d) => n + d.created, 0),
      resolved: slice.reduce((n, d) => n + d.resolved, 0),
    })
  }
  return { buckets, weekly: true }
}

const W = 720
const H = 220
const PAD = { top: 12, right: 8, bottom: 26, left: 34 }

export function DailyChart({ daily }: { daily: { date: string; created: number; resolved: number }[] }) {
  const { buckets, weekly } = bucketize(daily)
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const base = PAD.top + plotH
  const max = Math.max(1, ...buckets.flatMap((b) => [b.created, b.resolved]))
  const step = niceStep(max)
  const top = Math.ceil(max / step) * step
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step)
  const band = plotW / Math.max(1, buckets.length)
  const barW = Math.max(2, Math.min(12, (band * 0.7 - 2) / 2))
  const y = (v: number) => (v / top) * plotH
  const labelEvery = Math.max(1, Math.ceil(buckets.length / 7))
  const totals = { created: daily.reduce((n, d) => n + d.created, 0), resolved: daily.reduce((n, d) => n + d.resolved, 0) }
  const name = (b: Bucket) => (weekly ? `${long(b.start)} – ${long(b.end)}` : long(b.start))

  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-chart-1" aria-hidden /> Dibuat <span className="font-mono text-fg">{totals.created}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-sm bg-chart-2" aria-hidden /> Diselesaikan <span className="font-mono text-fg">{totals.resolved}</span>
        </span>
        <span className="text-xs text-subtle">{weekly ? 'Per minggu (7 hari), WIB' : 'Per hari, WIB'}</span>
      </figcaption>
      <div className="-mx-1 overflow-x-auto px-1">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[34rem]" role="img" aria-label={`Tiket dibuat dan diselesaikan ${weekly ? 'per minggu' : 'per hari'}: total ${totals.created} dibuat, ${totals.resolved} diselesaikan.`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={base - y(t)} y2={base - y(t)} className="stroke-line" strokeWidth={1} />
              <text x={PAD.left - 8} y={base - y(t)} dy="0.32em" textAnchor="end" className="fill-subtle font-mono text-[11px]">
                {t}
              </text>
            </g>
          ))}
          {buckets.map((b, i) => {
            const x0 = PAD.left + i * band
            const cx = x0 + band / 2
            return (
              <g key={b.start} className="group">
                <title>{`${name(b)}: ${b.created} dibuat, ${b.resolved} diselesaikan`}</title>
                <rect x={x0} y={PAD.top} width={band} height={plotH} className="fill-transparent group-hover:fill-fg/5" />
                {b.created ? <path d={column(cx - barW - 1, barW, base, y(b.created))} className="fill-chart-1" /> : null}
                {b.resolved ? <path d={column(cx + 1, barW, base, y(b.resolved))} className="fill-chart-2" /> : null}
                {i % labelEvery === 0 || i === buckets.length - 1 ? (
                  <text x={cx} y={H - 8} textAnchor="middle" className="fill-subtle text-[11px]">
                    {short(b.start)}
                  </text>
                ) : null}
              </g>
            )
          })}
          <line x1={PAD.left} x2={W - PAD.right} y1={base} y2={base} className="stroke-line-strong" strokeWidth={1} />
        </svg>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer text-xs text-primary">Lihat sebagai tabel</summary>
        <div className="mt-2 max-h-72 overflow-auto rounded-lg border border-line">
          <table className="w-full text-left text-xs [&_td]:px-3 [&_td]:py-1.5 [&_th]:px-3 [&_th]:py-1.5">
            <thead className="sticky top-0 bg-surface-2 text-subtle">
              <tr>
                <th>{weekly ? 'Minggu' : 'Tanggal'}</th>
                <th className="text-right">Dibuat</th>
                <th className="text-right">Diselesaikan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {buckets.map((b) => (
                <tr key={b.start}>
                  <td>{name(b)}</td>
                  <td className="text-right font-mono tabular-nums">{b.created}</td>
                  <td className="text-right font-mono tabular-nums">{b.resolved}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}

const BAR_W = 200

/** Single-series horizontal bars with the value at the tip (status/priority/CSAT distributions). */
export function BarList({ items, label }: { items: { label: string; value: number; href?: string }[]; label: string }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="flex flex-col gap-2.5" aria-label={label}>
      {items.map((item) => {
        const w = (item.value / max) * BAR_W
        const text = item.href ? (
          <Link href={item.href} className="truncate text-fg hover:text-primary">
            {item.label}
          </Link>
        ) : (
          <span className="truncate text-fg">{item.label}</span>
        )
        return (
          <li key={item.label} className="grid grid-cols-[minmax(0,10rem)_minmax(3rem,1fr)_2.5rem] items-center gap-3 text-sm">
            {text}
            <svg viewBox={`0 0 ${BAR_W} 10`} preserveAspectRatio="none" className="h-2.5 w-full" aria-hidden>
              <rect width={BAR_W} height={10} className="fill-surface-2" />
              {w > 0 ? <rect width={Math.max(w, 2)} height={10} className="fill-chart-1" /> : null}
            </svg>
            <span className="text-right font-mono text-sm tabular-nums text-fg">{item.value}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** SLA tally as one stacked bar: met · late · still open (2 px surface gaps between segments). */
export function SlaBar({ met, late, open }: { met: number; late: number; open: number }) {
  const total = met + late + open
  const parts = [
    { key: 'met', value: met, label: 'Tepat waktu', className: 'fill-success', swatch: 'bg-success' },
    { key: 'late', value: late, label: 'Terlambat', className: 'fill-danger', swatch: 'bg-danger' },
    { key: 'open', value: open, label: 'Masih berjalan', className: 'fill-subtle/50', swatch: 'bg-subtle/50' },
  ]
  let x = 0
  const visible = parts.filter((p) => p.value > 0)
  const gap = 2
  const usable = BAR_W * 2 - gap * Math.max(0, visible.length - 1)
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${BAR_W * 2} 12`} preserveAspectRatio="none" className="h-3 w-full" role="img" aria-label={`${met} tepat waktu, ${late} terlambat, ${open} masih berjalan`}>
        {total ? (
          visible.map((p) => {
            const w = (p.value / total) * usable
            const rect = <rect key={p.key} x={x} width={w} height={12} className={p.className} />
            x += w + gap
            return rect
          })
        ) : (
          <rect width={BAR_W * 2} height={12} className="fill-surface-2" />
        )}
      </svg>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        {parts.map((p) => (
          <li key={p.key} className="inline-flex items-center gap-1.5">
            <span className={cn('size-2 rounded-sm', p.swatch)} aria-hidden />
            {p.label} <span className="font-mono text-fg">{p.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
