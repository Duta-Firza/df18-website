import { getSettings } from '@/lib/data'
import { siteBase, siteFromRequest } from '@/lib/request-site'

/** RFC 9116 security.txt, served on both hosts. */
export async function GET(request: Request) {
  const ctx = siteFromRequest(request)
  const settings = await getSettings()
  const csirtBase = ctx.csirtUrl ?? `${ctx.webUrl}/csirt`
  const body = [
    `Contact: mailto:${settings.csirt.email}`,
    `Contact: ${csirtBase}/report-incident`,
    `Expires: ${settings.securityTxtExpires}`,
    `Encryption: ${ctx.csirtUrl ?? ctx.webUrl}/pgp-key.asc`,
    `Policy: ${csirtBase}/rfc2350`,
    'Preferred-Languages: id, en',
    `Canonical: ${siteBase(ctx)}/.well-known/security.txt`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
