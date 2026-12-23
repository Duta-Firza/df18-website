import { readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { Reader, type CountryResponse } from 'mmdb-lib'

/**
 * Country of a visitor: a trusted CDN/proxy header when present, otherwise the DB-IP Lite country
 * database (CC BY 4.0, `pnpm geoip:update`). Only the ISO code is kept; the IP is not.
 */
const HEADERS = ['cf-ipcountry', 'x-vercel-ip-country', 'cloudfront-viewer-country', 'x-country-code']

export function countryFromHeaders(headers: Headers): string | null {
  for (const name of HEADERS) {
    const v = headers.get(name)?.toUpperCase()
    if (v && /^[A-Z]{2}$/.test(v) && v !== 'XX' && v !== 'T1') return v
  }
  return null
}

/** Nearest directory with pnpm-workspace.yaml (repo root), else cwd. */
function repoRoot() {
  let dir = process.cwd()
  for (let i = 0; i < 6; i++) {
    try {
      statSync(path.join(/*turbopackIgnore: true*/ dir, 'pnpm-workspace.yaml'))
      return dir
    } catch {
      const parent = path.dirname(dir)
      if (parent === dir) break
      dir = parent
    }
  }
  return process.cwd()
}

export const geoipPath = () =>
  path.resolve(/*turbopackIgnore: true*/ repoRoot(), process.env.GEOIP_DB || 'storage/geoip/dbip-country-lite.mmdb')

type Loaded = { reader: Reader<CountryResponse> | null; mtime: number; checkedAt: number }
const globalForGeo = globalThis as typeof globalThis & { __df18Geo?: Loaded }

function reader(now = Date.now()): Reader<CountryResponse> | null {
  const loaded = globalForGeo.__df18Geo
  // Re-check the file at most every 10 minutes (picks up monthly updates without a restart).
  if (loaded && now - loaded.checkedAt < 10 * 60 * 1000) return loaded.reader
  const file = geoipPath()
  try {
    const mtime = statSync(/*turbopackIgnore: true*/ file).mtimeMs
    if (loaded?.reader && loaded.mtime === mtime) {
      loaded.checkedAt = now
      return loaded.reader
    }
    const next = new Reader<CountryResponse>(readFileSync(/*turbopackIgnore: true*/ file))
    globalForGeo.__df18Geo = { reader: next, mtime, checkedAt: now }
    return next
  } catch {
    globalForGeo.__df18Geo = { reader: null, mtime: 0, checkedAt: now }
    return null
  }
}

export function countryOf(ip: string, headers: Headers): string | null {
  const fromHeader = countryFromHeaders(headers)
  if (fromHeader) return fromHeader
  if (!ip || ip === 'unknown') return null
  try {
    const code = reader()?.get(ip)?.country?.iso_code
    return code && /^[A-Z]{2}$/.test(code) ? code : null
  } catch {
    return null
  }
}
