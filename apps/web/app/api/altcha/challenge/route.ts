import { hitRateLimit } from '@df18/db'
import { createCaptchaChallenge } from '@df18/security/captcha'
import { getClientIp } from '@df18/security/client-ip'

/** Issues proof-of-work challenges for public forms. */
export async function GET(request: Request) {
  const limit = await hitRateLimit(`altcha:${getClientIp(request.headers)}`, {
    limit: 60,
    windowSeconds: 600,
  })
  if (!limit.allowed) return Response.json({ error: 'rate_limited' }, { status: 429 })
  const challenge = await createCaptchaChallenge()
  return Response.json(challenge, { headers: { 'cache-control': 'no-store' } })
}
