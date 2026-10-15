import { eight, LOGO_VIEWBOX, shapes } from '../brand/logo-geometry'
import { cn } from '../lib/cn'

/**
 * Inline DF18 logo. Colors come from CSS variables so one instance adapts to light and dark themes:
 * the navy slabs are lifted on dark backgrounds (same values as palettes.dark).
 */
export function Logo({
  className,
  mark = false,
  title = 'DF18 — PT Duta Firza Mulia',
}: {
  className?: string
  mark?: boolean
  title?: string
}) {
  return (
    <svg
      viewBox={mark ? LOGO_VIEWBOX.mark : LOGO_VIEWBOX.full}
      role="img"
      aria-label={title}
      className={cn(
        '[--logo-d:#3BB4CC] [--logo-digits:#1A8FC8] [--logo-slate-d:#1C2A3A] [--logo-slate-l:#3A4A5E] dark:[--logo-digits:#2FA3DB] dark:[--logo-slate-d:#34465D] dark:[--logo-slate-l:#5A6E87]',
        className,
      )}
    >
      <path d={shapes.topLeft} fill="var(--logo-slate-l)" />
      <path d={shapes.topRight} fill="var(--logo-slate-d)" />
      <path d={shapes.bottomLeft} fill="var(--logo-slate-l)" />
      <path d={shapes.bottomRight} fill="var(--logo-slate-d)" />
      <path d={shapes.prismLeft} fill="#3BB4CC" />
      <path d={shapes.prismRight} fill="#1A8FC8" />
      <path d={shapes.f} fill="#FFFFFF" />
      {mark ? null : (
        <>
          <path d={shapes.d} fill="var(--logo-d)" />
          <path d={shapes.one} fill="var(--logo-digits)" />
          <g fill="none" stroke="var(--logo-digits)" strokeWidth={eight.strokeWidth}>
            <rect {...eight.top} />
            <rect {...eight.bottom} />
          </g>
        </>
      )}
    </svg>
  )
}
