/**
 * Invalidate cached content on a running web app (what the admin does after an edit).
 * Usage: pnpm revalidate pages settings   (defaults to WEB_URL; override with REVALIDATE_URL)
 */
import { signRequest } from '../packages/security/src/hmac.ts'

const tags = process.argv.slice(2)
const secret = process.env.REVALIDATE_SECRET
if (!tags.length || !secret) {
  console.error('Usage: pnpm revalidate <tag...>  (REVALIDATE_SECRET must be set)')
  process.exit(1)
}
const base = process.env.REVALIDATE_URL ?? process.env.WEB_URL ?? 'http://df18.localhost:3000'
const body = JSON.stringify({ tags })
const res = await fetch(`${base}/api/internal/revalidate`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-df18-signature': signRequest(secret, body) },
  body,
})
console.log(res.status, await res.text())
process.exit(res.ok ? 0 : 1)
