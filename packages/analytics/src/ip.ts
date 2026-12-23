import ipaddr from 'ipaddr.js'

/** IP / CIDR lists (staff exclusions). IPv4-mapped IPv6 addresses match their IPv4 form. */
export type IpRange = [ipaddr.IPv4 | ipaddr.IPv6, number]

const parseAddr = (s: string) => {
  const a = ipaddr.parse(s)
  return a.kind() === 'ipv6' && (a as ipaddr.IPv6).isIPv4MappedAddress() ? (a as ipaddr.IPv6).toIPv4Address() : a
}

export function parseIpList(entries: string[]): { ranges: IpRange[]; invalid: string[] } {
  const ranges: IpRange[] = []
  const invalid: string[] = []
  for (const raw of entries) {
    const entry = raw.trim()
    if (!entry) continue
    try {
      if (entry.includes('/')) {
        const [addr, bits] = ipaddr.parseCIDR(entry)
        ranges.push([addr.kind() === 'ipv6' && (addr as ipaddr.IPv6).isIPv4MappedAddress() ? (addr as ipaddr.IPv6).toIPv4Address() : addr, bits])
      } else {
        const addr = parseAddr(entry)
        ranges.push([addr, addr.kind() === 'ipv4' ? 32 : 128])
      }
    } catch {
      invalid.push(entry)
    }
  }
  return { ranges, invalid }
}

export function ipInRanges(ip: string, ranges: IpRange[]): boolean {
  if (!ranges.length || !ip || ip === 'unknown') return false
  try {
    const addr = parseAddr(ip)
    return ranges.some(([range, bits]) => range.kind() === addr.kind() && addr.match(range, bits))
  } catch {
    return false
  }
}

export const isValidIpOrCidr = (entry: string) => parseIpList([entry]).invalid.length === 0
