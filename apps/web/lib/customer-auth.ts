import 'server-only'
import { createCustomerAuth, type CustomerAuth } from '@df18/auth/customer'
import { deliverEmail, queueEmail } from '@df18/email'
import {
  CustomerPasswordReset,
  CustomerVerifyEmail,
  customerResetSubject,
  customerVerifySubject,
} from '@df18/email/templates/ticket'
import { cookies, headers } from 'next/headers'
import { after } from 'next/server'
import { cache } from 'react'

const globalForAuth = globalThis as typeof globalThis & { __df18CustomerAuth?: CustomerAuth }

/**
 * Send after the response when inside a request, so "forgot password" and sign-up answer in the same
 * time whether or not the address has an account. Outside a request, send right away.
 */
async function deliverSoon(id: string) {
  try {
    after(() => deliverEmail(id))
  } catch {
    await deliverEmail(id)
  }
}

/** Support portal accounts (Better Auth). Lazily created so builds don't need secrets or a database. */
export function getCustomerAuth(): CustomerAuth {
  globalForAuth.__df18CustomerAuth ??= createCustomerAuth({
    sendEmail: async ({ kind, to, name, url, locale }) => {
      const id = await queueEmail({
        to: [to],
        subject: kind === 'verify' ? customerVerifySubject(locale) : customerResetSubject(locale),
        element:
          kind === 'verify'
            ? CustomerVerifyEmail({ locale, name, url })
            : CustomerPasswordReset({ locale, name, url }),
        ref: { kind: `customer-${kind}`, id: to },
      })
      if (!process.env.SMTP_URL && process.env.NODE_ENV !== 'production')
        console.info(`[support-auth] ${kind} link for ${to}: ${url}`)
      await deliverSoon(id)
    },
  })
  return globalForAuth.__df18CustomerAuth
}

export type Customer = {
  id: string
  name: string
  /** Lower-case, verified. */
  email: string
  company: string
  phone: string
  locale: 'id' | 'en'
}

/** Session cookie names (`__Secure-` prefixed on https). */
const SESSION_COOKIE = /^(__Secure-)?df18_cust\.session_token$/

/**
 * Signed-in customer for this request, or null. Only touches the database when the browser sends a
 * session cookie, so anonymous visitors cost nothing. Unverified accounts never count as signed in.
 */
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const store = await cookies()
  if (!store.getAll().some((c) => SESSION_COOKIE.test(c.name))) return null
  try {
    // Cookies as they are now: after a Server Function rotated the session (password change),
    // the page re-rendered in the same request must see the new cookie, not the request's old one.
    const requestHeaders = new Headers(await headers())
    requestHeaders.set('cookie', store.toString())
    const session = await getCustomerAuth().api.getSession({ headers: requestHeaders })
    const user = session?.user
    if (!user?.emailVerified) return null
    const extra = user as typeof user & {
      company?: string | null
      phone?: string | null
      locale?: string | null
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email.toLowerCase(),
      company: extra.company ?? '',
      phone: extra.phone ?? '',
      locale: extra.locale === 'en' ? 'en' : 'id',
    }
  } catch (error) {
    console.error('[support-auth] session lookup failed', error)
    return null
  }
})
