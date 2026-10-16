import 'server-only'
import { can, type Permission, type StaffRole } from '@df18/auth/permissions'
import { createStaffAuth, type StaffAuth } from '@df18/auth/staff'
import type { Actor } from '@df18/db/admin'
import { deliverEmail, queueEmail } from '@df18/email'
import { StaffInvite, StaffPasswordReset } from '@df18/email/templates/staff'
import { getClientIp } from '@df18/security/client-ip'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'

const globalForAuth = globalThis as typeof globalThis & { __df18StaffAuth?: StaffAuth }

/** Lazily created so builds don't need secrets or a database. */
export function getAuth(): StaffAuth {
  globalForAuth.__df18StaffAuth ??= createStaffAuth({
    sendEmail: async ({ kind, to, name, url }) => {
      const id = await queueEmail({
        to: [to],
        subject: kind === 'invite' ? 'Undangan ke Admin DF18' : 'Atur ulang kata sandi Admin DF18',
        element: kind === 'invite' ? StaffInvite({ name, url }) : StaffPasswordReset({ name, url }),
        ref: { kind: `staff-${kind}`, id: to },
      })
      if (!process.env.SMTP_URL && process.env.NODE_ENV !== 'production') console.info(`[auth] ${kind} link for ${to}: ${url}`)
      await deliverEmail(id)
    },
  })
  return globalForAuth.__df18StaffAuth
}

export type Staff = {
  id: string
  email: string
  name: string
  role: StaffRole
  twoFactorEnabled: boolean
  image?: string | null
}

/** Current session (cached per request). */
export const getSession = cache(async () => getAuth().api.getSession({ headers: await headers() }))

/**
 * Gate for every admin page and action: signed in, not banned, 2FA enrolled, and (optionally) allowed.
 * Without 2FA the only reachable page is /setup-2fa.
 */
export async function requireStaff(permission?: Permission, { allowWithout2fa = false } = {}): Promise<Staff> {
  const session = await getSession()
  if (!session) redirect('/login')
  const user = session.user as typeof session.user & { role?: string; banned?: boolean; twoFactorEnabled?: boolean }
  if (user.banned) redirect('/login?error=banned')
  if (!user.twoFactorEnabled && !allowWithout2fa) redirect('/setup-2fa')
  if (permission && !can(user.role, permission)) redirect('/?denied=1')
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: (user.role ?? 'editor') as StaffRole,
    twoFactorEnabled: Boolean(user.twoFactorEnabled),
    image: user.image,
  }
}

/** Audit actor for the current request. */
export async function actorFor(staff: Staff): Promise<Actor> {
  const h = await headers()
  return { id: staff.id, email: staff.email, role: staff.role, ip: getClientIp(h), userAgent: h.get('user-agent') ?? undefined }
}
