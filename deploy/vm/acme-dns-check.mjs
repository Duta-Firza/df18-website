// Checks that every authoritative name server serves the expected ACME TXT values.
//   node acme-dns-check.mjs <records-file>      (lines: "<name> <value>", as acme-dns-hook.sh writes)
// Prints one line per record and name server; exits 0 only when every server serves every value.
// The servers are asked directly (not through a caching resolver), so the answer reflects what
// Let's Encrypt will see, including a secondary that has not picked up the new zone serial yet.
import { readFileSync } from 'node:fs'
import { Resolver, resolve4, resolveNs } from 'node:dns/promises'

const file = process.argv[2]
if (!file) {
  console.error('usage: node acme-dns-check.mjs <records-file>')
  process.exit(2)
}
const records = readFileSync(file, 'utf8')
  .split('\n')
  .map((line) => line.trim().split(/\s+/))
  .filter((parts) => parts.length === 2)
if (records.length === 0) {
  console.error(`no records in ${file}`)
  process.exit(2)
}

/** Name servers (host + IPv4) of the closest enclosing zone that has NS records. */
const zoneCache = new Map()
async function nameServers(name) {
  const labels = name.split('.')
  for (let i = 1; i < labels.length - 1; i++) {
    const zone = labels.slice(i).join('.')
    if (zoneCache.has(zone)) return zoneCache.get(zone)
    let hosts
    try {
      hosts = await resolveNs(zone)
    } catch {
      continue
    }
    if (hosts.length === 0) continue
    const servers = []
    for (const host of hosts.sort()) {
      for (const ip of await resolve4(host).catch(() => [])) servers.push({ host, ip })
    }
    zoneCache.set(zone, servers)
    return servers
  }
  throw new Error(`no name servers found for ${name}`)
}

async function txtValues(ip, name) {
  const resolver = new Resolver({ timeout: 5000, tries: 2 })
  resolver.setServers([ip])
  try {
    return (await resolver.resolveTxt(name)).map((chunks) => chunks.join(''))
  } catch (error) {
    return error.code === 'ENODATA' || error.code === 'ENOTFOUND' ? [] : null
  }
}

let ok = true
for (const [name, value] of records) {
  const servers = await nameServers(name)
  if (servers.length === 0) throw new Error(`no reachable name servers for ${name}`)
  const states = []
  for (const { host, ip } of servers) {
    const values = await txtValues(ip, name)
    const state = values === null ? 'error' : values.includes(value) ? 'ok' : 'missing'
    if (state !== 'ok') ok = false
    states.push(`${host}=${state}`)
  }
  console.log(`${name} ${states.join(' ')}`)
}
console.log(`${new Date().toISOString()} ${ok ? 'all records served' : 'waiting'}`)
process.exit(ok ? 0 : 1)
