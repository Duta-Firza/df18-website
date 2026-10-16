import 'server-only'
import { customerAuthSecret } from '@df18/auth/customer'
import {
  addGrant,
  decodeGrants,
  encodeGrants,
  GRANT_COOKIE,
  GRANT_TTL_SECONDS,
} from '@df18/ticketing/grants'
import { findTicketForAccess } from '@df18/ticketing/queries'
import { cookies } from 'next/headers'
import { getCustomer, type Customer } from '@/lib/customer-auth'
import { WEB_URL } from '@/lib/env'

/**
 * Who may open a ticket in the portal: the signed-in customer whose verified email is the requester's,
 * or a browser holding a signed grant for it (set when the ticket was submitted here or opened from an
 * emailed link). Callers answer "not found" for both a missing ticket and a denied one.
 */

export const grantCookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: WEB_URL.startsWith('https://'),
  path: '/',
  maxAge: GRANT_TTL_SECONDS,
} as const

/** Ticket ids granted to this browser (newest first). */
export async function readGrants(): Promise<string[]> {
  const value = (await cookies()).get(GRANT_COOKIE)?.value
  return value ? decodeGrants(customerAuthSecret(), value) : []
}

/** Grant cookie value with `ticketId` added to the existing grants. */
export function grantValue(existing: string | undefined, ticketId: string): string {
  const secret = customerAuthSecret()
  return encodeGrants(secret, addGrant(decodeGrants(secret, existing), ticketId))
}

/** Remember a ticket in this browser (Server Functions only — cookies can't be set while rendering). */
export async function grantTicket(ticketId: string) {
  const store = await cookies()
  store.set(GRANT_COOKIE, grantValue(store.get(GRANT_COOKIE)?.value, ticketId), grantCookieOptions)
}

export type AccessTicket = NonNullable<Awaited<ReturnType<typeof findTicketForAccess>>>

export type TicketAccess = {
  ticket: AccessTicket
  customer: Customer | null
  /** `account`: the signed-in customer owns the ticket; `grant`: this browser holds a grant. */
  via: 'account' | 'grant'
}

export async function ticketAccess(by: {
  id?: string
  trackingId?: string
}): Promise<TicketAccess | null> {
  const ticket = await findTicketForAccess(by)
  if (!ticket) return null
  const customer = await getCustomer()
  if (customer && customer.email === ticket.email.toLowerCase())
    return { ticket, customer, via: 'account' }
  if ((await readGrants()).includes(ticket.id)) return { ticket, customer, via: 'grant' }
  return null
}

/** Author recorded for replies/close/reopen: the account when it owns the ticket, else the requester. */
export function accessAuthor(access: TicketAccess) {
  return access.via === 'account' && access.customer
    ? { name: access.customer.name, email: access.customer.email, customerId: access.customer.id }
    : { name: access.ticket.name, email: access.ticket.email }
}
