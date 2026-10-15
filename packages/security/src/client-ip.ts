/**
 * Client IP for rate limiting. Behind a reverse proxy set TRUST_PROXY_HOPS to the number of proxies
 * that append to X-Forwarded-For (e.g. 1 for Caddy/Nginx); the value is then taken that many entries
 * from the right, so a client cannot spoof it by sending its own header.
 */
export function getClientIp(
  headers: Headers,
  trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0),
): string {
  if (trustProxyHops > 0) {
    const chain = (headers.get('x-forwarded-for') ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
    const ip = chain[chain.length - trustProxyHops]
    if (ip) return ip
  }
  return headers.get('x-real-ip') ?? 'unknown'
}
