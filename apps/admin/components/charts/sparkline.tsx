import { cn } from '@df18/ui/lib/cn'
import { columnPath } from './scale'

const W = 300
const H = 44

/**
 * Compact column sparkline (e.g. pageviews per minute). Each column has a native tooltip; the
 * `label` summarises the series for screen readers.
 */
export function Sparkline({
  values,
  label,
  title,
  className,
}: {
  values: number[]
  label: string
  /** Tooltip text of column `i`. */
  title: (value: number, i: number) => string
  className?: string
}) {
  const max = Math.max(1, ...values)
  const band = W / Math.max(1, values.length)
  const gap = Math.min(2, band / 3)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn('h-11 w-full', className)} role="img" aria-label={label}>
      <line x1={0} x2={W} y1={H - 0.5} y2={H - 0.5} className="stroke-line-strong" strokeWidth={1} />
      {values.map((v, i) => (
        <g key={i} className="group">
          <title>{title(v, i)}</title>
          <rect x={i * band} width={band} height={H} className="fill-transparent group-hover:fill-fg/5" />
          {v > 0 ? <path d={columnPath(i * band + gap / 2, band - gap, H - 1, Math.max(2, (v / max) * (H - 4)), 2)} className="fill-chart-1" /> : null}
        </g>
      ))}
    </svg>
  )
}

/**
 * Share bar behind a table cell (breakdown rows): a rect sized by `value / max` in a stretched SVG,
 * so no inline width style is needed. Place inside a `relative` element.
 */
export function ShareBar({ value, max }: { value: number; max: number }) {
  const w = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  if (!w) return null
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" className="pointer-events-none absolute inset-y-1 left-0 h-[calc(100%-0.5rem)] w-full" aria-hidden>
      <rect width={Math.max(w, 0.8)} height={10} rx={0} className="fill-primary/12" />
    </svg>
  )
}
