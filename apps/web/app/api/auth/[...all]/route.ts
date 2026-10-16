import { getCustomerAuth } from '@/lib/customer-auth'

/**
 * Better Auth endpoints for support portal accounts. The portal's forms call `auth.api.*` from server
 * actions (with captcha and rate limits in front), so only the two links we email are served here:
 *  - GET /api/auth/verify-email?token=…&callbackURL=…   (verifies, signs in, redirects to /support)
 *  - GET /api/auth/reset-password/<token>?callbackURL=…  (redirects to /support/reset-password?token=…)
 * Everything else answers 404, so sign-up can't bypass the captcha by posting here directly.
 */
const allowed = [/^\/api\/auth\/verify-email$/, /^\/api\/auth\/reset-password\/[^/]+$/]

export async function GET(request: Request) {
  const { pathname } = new URL(request.url)
  if (!allowed.some((re) => re.test(pathname))) {
    return new Response('Not found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
    })
  }
  return getCustomerAuth().handler(request)
}
