/**
 * DF18 logo geometry, taken from the official vector logo (logo/logo_df18_vector.svg),
 * in its 1024×846 canvas coordinates.
 * Shared by the React logo components and scripts/generate-brand.ts so every variant stays identical.
 */

export const LOGO_VIEWBOX = { full: '86 23 834 800', mark: '176 23 654 800' } as const

/** Visual center of the logo (prism axis / vertical middle), used to position it in compositions. */
export const LOGO_CENTER = { x: 503, y: 423 } as const

export const shapes = {
  /** Isometric slab above the prism, split into lit (left) and shaded (right) faces. */
  topLeft: 'M503 37 L503 400 L188 213 Z',
  topRight: 'M503 37 L818 213 L503 400 Z',
  /** Isometric slab below the prism. */
  bottomLeft: 'M503 455 L503 810 L190 632 Z',
  bottomRight: 'M503 455 L815 632 L503 810 Z',
  /** Whole slabs, used by single-color variants to avoid a seam between the halves. */
  top: 'M188 213 L503 37 L818 213 L503 400 Z',
  bottom: 'M190 632 L503 455 L815 632 L503 810 Z',
  /** Vertical hexagonal prism. */
  prism: 'M503 150 L652 235 L652 610 L503 695 L355 610 L355 235 Z',
  prismLeft: 'M503 150 L503 695 L355 610 L355 235 Z',
  prismRight: 'M503 150 L652 235 L652 610 L503 695 Z',
  /** The white "F". */
  f: 'M424 260 H627 V350 H520 V382 H615 V462 H520 V588 H424 Z',
  /** The "D" on the left. */
  d: 'M100 327 H172 A93 94 0 0 1 172 515 H100 Z',
  /** The "1". */
  one: 'M706 330 H744 V513 H706 V383 L670 398 V356 Z',
} as const

/** The "8" is drawn as two stroked rounded rectangles. */
export const eight = {
  strokeWidth: 30,
  top: { x: 787, y: 341, width: 98, height: 72, rx: 36 },
  bottom: { x: 781, y: 421, width: 110, height: 80, rx: 40 },
} as const

export type LogoPalette = {
  slateLight: string
  slateDark: string
  prismLeft: string
  prismRight: string
  f: string
  d: string
  digits: string
  glow: string | null
}

export const palettes = {
  /** Official colors, for light backgrounds. */
  color: {
    slateLight: '#3A4B60',
    slateDark: '#1B2838',
    prismLeft: '#3DB3CC',
    prismRight: '#1A92C4',
    f: '#FFFFFF',
    d: '#3DB3CC',
    digits: '#1A8CC0',
    glow: null,
  },
  /** Navy faces lifted so the slabs stay visible on dark backgrounds. */
  dark: {
    slateLight: '#5A6E87',
    slateDark: '#34465D',
    prismLeft: '#3DB3CC',
    prismRight: '#1A92C4',
    f: '#FFFFFF',
    d: '#3DB3CC',
    digits: '#2FA3DB',
    glow: '#3DB3CC',
  },
} satisfies Record<string, LogoPalette>

type SvgOptions = { mark?: boolean; title?: string } & (
  { palette: LogoPalette; mono?: never } | { mono: string; palette?: never }
)

/** Render the logo as a standalone SVG document string. */
export function logoSvg(options: SvgOptions): string {
  const p: LogoPalette = options.mono
    ? {
        slateLight: options.mono,
        slateDark: options.mono,
        prismLeft: options.mono,
        prismRight: options.mono,
        f: 'transparent',
        d: options.mono,
        digits: options.mono,
        glow: null,
      }
    : (options.palette ?? palettes.color)
  const viewBox = options.mark ? LOGO_VIEWBOX.mark : LOGO_VIEWBOX.full
  const title = options.title ?? 'DF18 — PT Duta Firza Mulia'
  const mono = Boolean(options.mono)
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${title}">`,
    `<title>${title}</title>`,
  ]
  if (p.glow) {
    parts.push(
      '<defs><filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter></defs>',
      `<path d="${shapes.prism}" fill="${p.glow}" opacity=".4" filter="url(#g)"/>`,
    )
  }
  if (mono) {
    // Single-color: slabs, then the prism punched out with a gap so the F reads as negative space.
    parts.push(
      `<mask id="m"><rect x="0" y="0" width="1024" height="846" fill="#fff"/><path d="${shapes.prism}" fill="#000" stroke="#000" stroke-width="24"/></mask>`,
      `<g mask="url(#m)" fill="${p.slateLight}"><path d="${shapes.top}"/><path d="${shapes.bottom}"/></g>`,
      `<path d="${shapes.prism} ${shapes.f}" fill="${p.prismLeft}" fill-rule="evenodd"/>`,
    )
  } else {
    parts.push(
      `<path d="${shapes.topLeft}" fill="${p.slateLight}"/>`,
      `<path d="${shapes.topRight}" fill="${p.slateDark}"/>`,
      `<path d="${shapes.bottomLeft}" fill="${p.slateLight}"/>`,
      `<path d="${shapes.bottomRight}" fill="${p.slateDark}"/>`,
      `<path d="${shapes.prismLeft}" fill="${p.prismLeft}"/>`,
      `<path d="${shapes.prismRight}" fill="${p.prismRight}"/>`,
      `<path d="${shapes.f}" fill="${p.f}"/>`,
    )
  }
  if (!options.mark) {
    const e = eight
    parts.push(
      `<path d="${shapes.d}" fill="${p.d}"/>`,
      `<path d="${shapes.one}" fill="${p.digits}"/>`,
      `<g fill="none" stroke="${p.digits}" stroke-width="${e.strokeWidth}">`,
      `<rect x="${e.top.x}" y="${e.top.y}" width="${e.top.width}" height="${e.top.height}" rx="${e.top.rx}"/>`,
      `<rect x="${e.bottom.x}" y="${e.bottom.y}" width="${e.bottom.width}" height="${e.bottom.height}" rx="${e.bottom.rx}"/>`,
      '</g>',
    )
  }
  parts.push('</svg>')
  return parts.join('')
}
