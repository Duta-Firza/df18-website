/**
 * Download the free DB-IP "IP to Country Lite" database (CC BY 4.0, monthly) for visitor analytics.
 * Usage: pnpm geoip:update   → storage/geoip/dbip-country-lite.mmdb (override with GEOIP_DB)
 * Attribution required by the licence: "IP Geolocation by DB-IP" (https://db-ip.com), shown in the
 * admin analytics page and the privacy policy. Run monthly (e.g. cron); the web app picks it up
 * within 10 minutes without a restart.
 */
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { gunzipSync } from 'node:zlib'

const root = path.join(import.meta.dirname, '..')
const target = path.resolve(root, process.env.GEOIP_DB || 'storage/geoip/dbip-country-lite.mmdb')

const month = (offset: number) => {
  const d = new Date()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() - offset)
  return d.toISOString().slice(0, 7)
}

// The new month's file appears a few days into the month: fall back to the previous one.
let data: Buffer | null = null
let used = ''
for (const m of [month(0), month(1)]) {
  const url = `https://download.db-ip.com/free/dbip-country-lite-${m}.mmdb.gz`
  const res = await fetch(url)
  if (!res.ok) {
    console.log(`${url} → ${res.status}`)
    continue
  }
  data = gunzipSync(Buffer.from(await res.arrayBuffer()))
  used = m
  break
}
if (!data) {
  console.error('No DB-IP country database could be downloaded.')
  process.exit(1)
}
// Sanity check: MaxMind DB files end with a metadata section marker.
if (!data.includes(Buffer.from('\xab\xcd\xefMaxMind.com', 'latin1'))) {
  console.error('Downloaded file is not an MMDB database.')
  process.exit(1)
}
mkdirSync(path.dirname(target), { recursive: true })
const tmp = `${target}.${process.pid}.tmp`
writeFileSync(tmp, data)
renameSync(tmp, target)
console.log(`DB-IP country lite ${used} → ${path.relative(root, target)} (${(data.length / 1024 / 1024).toFixed(1)} MB)`)
