import { lookup } from 'node:dns/promises'
import ipaddr from 'ipaddr.js'

export class UnsafeUrlError extends Error {}

/** Reject anything that isn't a public unicast address (loopback, private, link-local, metadata…). */
export async function assertPublicUrl(raw: string): Promise<URL> {
  const url = new URL(raw)
  if (url.protocol !== 'https:' && url.protocol !== 'http:')
    throw new UnsafeUrlError(`Blocked protocol: ${url.protocol}`)
  if (url.username || url.password) throw new UnsafeUrlError('Credentials in URL are not allowed')
  const host = url.hostname.replace(/^\[|\]$/g, '')
  const addresses = ipaddr.isValid(host)
    ? [{ address: host }]
    : await lookup(host, { all: true, verbatim: true })
  for (const { address } of addresses) {
    let parsed = ipaddr.parse(address)
    if (parsed.kind() === 'ipv6' && (parsed as ipaddr.IPv6).isIPv4MappedAddress()) {
      parsed = (parsed as ipaddr.IPv6).toIPv4Address()
    }
    if (parsed.range() !== 'unicast')
      throw new UnsafeUrlError(`Blocked address ${address} (${parsed.range()})`)
  }
  return url
}

/**
 * Fetch an admin-configured external URL (RSS feeds) defensively: public addresses only, redirects
 * re-checked hop by hop, a timeout and a response size cap.
 * Note: DNS is resolved separately from the connection, so this does not fully stop DNS rebinding;
 * it is meant for trusted, admin-managed URLs.
 */
export async function safeFetch(
  raw: string,
  {
    headers = {},
    timeoutMs = 10_000,
    maxBytes = 6 * 1024 * 1024,
    maxRedirects = 3,
  }: {
    headers?: Record<string, string>
    timeoutMs?: number
    maxBytes?: number
    maxRedirects?: number
  } = {},
): Promise<{ status: number; headers: Headers; body: string; url: string }> {
  let url = await assertPublicUrl(raw)
  for (let hop = 0; ; hop++) {
    const res = await fetch(url, {
      headers: { 'user-agent': 'DF18-ThreatIntel/1.0 (+https://df18.co.id)', ...headers },
      redirect: 'manual',
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
      if (hop >= maxRedirects) throw new UnsafeUrlError('Too many redirects')
      url = await assertPublicUrl(new URL(res.headers.get('location')!, url).toString())
      continue
    }
    const declared = Number(res.headers.get('content-length') ?? 0)
    if (declared > maxBytes) throw new UnsafeUrlError(`Response too large (${declared} bytes)`)
    const reader = res.body?.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    while (reader) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBytes) {
        await reader.cancel()
        throw new UnsafeUrlError(`Response exceeded ${maxBytes} bytes`)
      }
      chunks.push(value)
    }
    return {
      status: res.status,
      headers: res.headers,
      body: Buffer.concat(chunks).toString('utf8'),
      url: url.toString(),
    }
  }
}
