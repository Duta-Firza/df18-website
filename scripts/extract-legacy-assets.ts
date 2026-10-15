/**
 * Extracts images embedded in the legacy MHTML snapshots (old-web/) into apps/web/public/legacy.
 * Run: node scripts/extract-legacy-assets.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'apps/web/public/legacy')

/** Output file (without extension) → filename fragment of the legacy Content-Location. */
const wanted: Record<string, Record<string, string>> = {
  'old-web/df18.co.id/duta firza mulia.mhtml': {
    'partners/kaspersky': 'Kaspersky_logotype_green.svg',
    'partners/pt': '/PT.png',
    'partners/splunk': 'Splunk-Emblem-scaled.png',
    'partners/rapid7': 'rapid7-e1748836920412.png',
    'partners/crowdstrike-falcon': 'CS-FALCON-e1748836870461.png',
    'posture/securityscorecard': 'security-scorecard.png',
    'posture/domsignal': 'domsignal-1024x1024.png',
    'posture/qualys-ssl-labs': 'qualys-removebg-preview',
    'posture/internet-nl': 'internet_nl_logo-removebg-preview.png',
    'posture/immuniweb-ssl': 'immuniweb_logo-removebg-preview.png',
    'posture/immuniweb-websec': 'websec-removebg-preview.png',
    'posture/securityheaders': 'sophos-removebg-preview',
    'posture/blacksight': 'blacksight-removebg-preview',
    'posture/gtmetrix': 'GTMatric-removebg-preview.png',
    'posture/pingdom': 'pingdom.png',
    'posture/pagespeed-insights': 'pgspeed-removebg-preview',
    'certifications/iso-27001': 'ISO-27001-logo-150x150-1.png',
    'certifications/sgs': 'SGS-e1749091401792-1005x1024.png',
    'certifications/splunk-power-user': 'splunk-pu-e1749012309616.png',
    'certifications/splunk-admin-security': 'splunk-admin-sec.png',
    'certifications/ceh': 'CEH.png',
    'certifications/opswat': 'opswat-1024x465.jpg',
    'certifications/kaspersky-partner-1': 'Kaspersky-Partnership-Badge-1788852210350-1024x596.png',
    'certifications/kaspersky-partner-2': 'Kaspersky-Partnership-Badge-1788852216382-1024x428.png',
  },
  'old-web/csirt.df18.co.id/DF18-CSIRT – Protect Your Digital Transformation.mhtml': {
    'certifications/iso-27001-sgs': 'logo_ISO__27001_SGS_actualizado.png',
  },
}

type Part = { headers: Record<string, string>; body: string }

function parseMhtml(raw: string): Part[] {
  const boundary = /boundary="?([^";\r\n]+)"?/i.exec(raw)?.[1]
  if (!boundary) throw new Error('No MIME boundary found')
  return raw
    .split(`--${boundary}`)
    .slice(1)
    .map((chunk) => {
      const split = chunk.search(/\r?\n\r?\n/)
      const head = chunk.slice(0, split)
      const headers: Record<string, string> = {}
      for (const line of head.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) {
        const i = line.indexOf(':')
        if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim()
      }
      return { headers, body: chunk.slice(split).trim() }
    })
}

function decode(part: Part): Buffer {
  const enc = part.headers['content-transfer-encoding']?.toLowerCase()
  if (enc === 'base64') return Buffer.from(part.body.replace(/\s+/g, ''), 'base64')
  if (enc === 'quoted-printable') {
    const text = part.body
      .replace(/=\r?\n/g, '')
      .replace(/=([0-9A-F]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16)))
    return Buffer.from(text, 'latin1')
  }
  return Buffer.from(part.body, 'binary')
}

const extFor = (type: string, location: string) =>
  ({ 'image/svg+xml': '.svg', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp' })[
    type
  ] ?? extname(new URL(location).pathname)

for (const [file, map] of Object.entries(wanted)) {
  const parts = parseMhtml(readFileSync(join(root, file), 'latin1'))
  for (const [name, fragment] of Object.entries(map)) {
    const part = parts.find((p) => p.headers['content-location']?.includes(fragment))
    if (!part) {
      console.warn('missing', fragment, 'in', file)
      continue
    }
    const type = part.headers['content-type']?.split(';')[0] ?? ''
    const target = join(outDir, name + extFor(type, part.headers['content-location']!))
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, decode(part))
    console.log('wrote', target.replace(root + '/', ''))
  }
}
