/**
 * DF18 logo geometry, redrawn from logo/DF18.png (1024×846 canvas coordinates).
 * Shared by the React <Logo> component and scripts/generate-brand.ts so every variant stays identical.
 */

export const LOGO_VIEWBOX = { full: '84 22 836 800', mark: '176 24 654 798' } as const

export const shapes = {
  /** Isometric slab above the prism, split into lit (left) and shaded (right) faces. */
  topLeft: 'M188 213 L503 37 L503 389 Z',
  topRight: 'M503 37 L817 213 L503 389 Z',
  /** Isometric slab below the prism. */
  bottomLeft: 'M190 632 L503 456 L503 808 Z',
  bottomRight: 'M503 456 L815 632 L503 808 Z',
  /** Whole slabs, used by single-color variants to avoid a seam between the halves. */
  top: 'M188 213 L503 37 L817 213 L503 389 Z',
  bottom: 'M190 632 L503 456 L815 632 L503 808 Z',
  /** Vertical hexagonal prism. */
  prism: 'M503 150 L651 233 L651 612 L503 695 L355 612 L355 233 Z',
  prismLeft: 'M503 150 L503 695 L355 612 L355 233 Z',
  prismRight: 'M503 150 L651 233 L651 612 L503 695 Z',
  /** The white "F". */
  f: 'M429 260 H621 Q625 260 625 264 V326 Q625 330 621 330 H520 V380 H608 Q612 380 612 384 V456 Q612 460 608 460 H520 V581 Q520 585 516 585 H429 Q425 585 425 581 V264 Q425 260 429 260 Z',
  /** The "D" on the left. */
  d: 'M100 328 H172 A93 92.5 0 0 1 172 513 H100 Z',
  /** The "1". */
  one: 'M671 349 L710 331 Q714 329 719 329 H736 Q741 329 741 334 V509 Q741 514 736 514 H708 Q703 514 703 509 V376 L677 386 Q669 389 669 381 V356 Q669 351 671 349 Z',
} as const

/** The "8" is drawn as two stroked rounded rectangles. */
export const eight = {
  strokeWidth: 34,
  top: { x: 790, y: 342, width: 90, height: 61, rx: 30 },
  bottom: { x: 783, y: 430, width: 104, height: 70, rx: 34 },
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
  /** Original colors, for light backgrounds. */
  color: {
    slateLight: '#3A4A5E',
    slateDark: '#1C2A3A',
    prismLeft: '#3BB4CC',
    prismRight: '#1A8FC8',
    f: '#FFFFFF',
    d: '#3BB4CC',
    digits: '#1A8FC8',
    glow: '#3BB4CC',
  },
  /** Navy faces lifted so the slabs stay visible on dark backgrounds. */
  dark: {
    slateLight: '#5A6E87',
    slateDark: '#34465D',
    prismLeft: '#3BB4CC',
    prismRight: '#1A8FC8',
    f: '#FFFFFF',
    d: '#3BB4CC',
    digits: '#2FA3DB',
    glow: '#3BB4CC',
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
      `<path d="${shapes.prism}" fill="${p.glow}" opacity=".45" filter="url(#g)"/>`,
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
