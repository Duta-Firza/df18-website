import type { SVGProps } from 'react'
import { eight, LOGO_VIEWBOX, shapes } from '../brand/logo-geometry'
import { cn } from '../lib/cn'

/**
 * CSS variables for the logo colors. Official colors in light mode; in dark mode the navy slabs are
 * lifted so they stay visible (same values as palettes.dark). Apply on any ancestor of <LogoShapes>.
 */
export const logoColorVars =
  '[--logo-d:#3DB3CC] [--logo-digits:#1A8CC0] [--logo-prism-l:#3DB3CC] [--logo-prism-r:#1A92C4] [--logo-slate-d:#1B2838] [--logo-slate-l:#3A4B60] dark:[--logo-digits:#2FA3DB] dark:[--logo-slate-d:#34465D] dark:[--logo-slate-l:#5A6E87]'

/** The logo's shapes as an SVG group, in the 1024×846 logo canvas. Reused by compositions. */
export function LogoShapes({ mark = false, ...props }: { mark?: boolean } & SVGProps<SVGGElement>) {
  return (
    <g {...props}>
      <path d={shapes.topLeft} fill="var(--logo-slate-l)" />
      <path d={shapes.topRight} fill="var(--logo-slate-d)" />
      <path d={shapes.bottomLeft} fill="var(--logo-slate-l)" />
      <path d={shapes.bottomRight} fill="var(--logo-slate-d)" />
      <path d={shapes.prismLeft} fill="var(--logo-prism-l)" />
      <path d={shapes.prismRight} fill="var(--logo-prism-r)" />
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
    </g>
  )
}

/** Inline DF18 logo that adapts to light and dark themes. */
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
      className={cn(logoColorVars, className)}
    >
      <LogoShapes mark={mark} />
    </svg>
  )
}
