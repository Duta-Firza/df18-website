/**
 * Regenerates the static brand SVGs from the shared logo geometry.
 * Run: node scripts/generate-brand.ts
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { logoSvg, palettes } from '../packages/ui/src/brand/logo-geometry.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'apps/web/public/brand')
mkdirSync(out, { recursive: true })

const files: Record<string, string> = {
  'df18-logo.svg': logoSvg({ palette: palettes.color }),
  'df18-logo-dark.svg': logoSvg({ palette: palettes.dark }),
  'df18-mark.svg': logoSvg({ palette: palettes.color, mark: true }),
  'df18-mark-dark.svg': logoSvg({ palette: palettes.dark, mark: true }),
  'df18-logo-mono-black.svg': logoSvg({ mono: '#0A1626' }),
  'df18-logo-mono-white.svg': logoSvg({ mono: '#FFFFFF' }),
}

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(out, name), svg + '\n')
  console.log('wrote', join('apps/web/public/brand', name))
}

// Favicon: the mark on its own, readable at 16px.
writeFileSync(
  join(root, 'apps/web/app/icon.svg'),
  logoSvg({ palette: palettes.color, mark: true, title: 'DF18' }) + '\n',
)
console.log('wrote apps/web/app/icon.svg')
