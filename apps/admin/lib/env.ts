const trim = (u: string) => u.replace(/\/+$/, '')

export const ADMIN_URL = trim(process.env.ADMIN_URL ?? 'http://admin.df18.localhost:3001')
export const WEB_URL = trim(process.env.WEB_URL ?? 'http://df18.localhost:3000')
export const CSIRT_URL = process.env.CSIRT_URL ? trim(process.env.CSIRT_URL) : null
