import { adminClient, twoFactorClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { ac, roles } from './permissions'

/** Browser client for the admin app (same origin, /api/auth). */
export const staffAuthClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [
    twoFactorClient({ onTwoFactorRedirect: () => window.location.assign('/two-factor') }),
    adminClient({ ac, roles }),
  ],
})
