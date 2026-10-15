/** Public base URLs. CSIRT_URL empty → the CSIRT section is served at WEB_URL/csirt. */
const trim = (u: string) => u.replace(/\/+$/, '')

export const WEB_URL = trim(process.env.WEB_URL ?? 'http://df18.localhost:3000')
export const CSIRT_URL = process.env.CSIRT_URL ? trim(process.env.CSIRT_URL) : null
export const ADMIN_URL = process.env.ADMIN_URL ? trim(process.env.ADMIN_URL) : null

/** Search engines may index the site only when explicitly enabled (launch). */
export const ALLOW_INDEXING = process.env.ALLOW_INDEXING === 'true'
