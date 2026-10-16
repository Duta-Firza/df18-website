'use server'

import { staffRoles, type StaffRole } from '@df18/auth/permissions'
import { recordAudit, resetStaffTwoFactor } from '@df18/db/admin'
import { randomBytes } from 'node:crypto'
import { headers } from 'next/headers'
import { z } from 'zod'
import { getAuth } from '@/lib/auth'
import { ADMIN_URL } from '@/lib/env'
import { runAction } from './helpers'

const inviteSchema = z.object({
  name: z.string().trim().min(2, 'Nama terlalu pendek').max(80),
  email: z.email('Email tidak valid').trim().toLowerCase(),
  role: z.enum(staffRoles as [StaffRole, ...StaffRole[]]),
})

async function targetUser(userId: string) {
  const user = await getAuth().api.getUser({ query: { id: userId }, headers: await headers() })
  if (!user) throw new Error('Pengguna tidak ditemukan')
  return user as typeof user & { role?: string }
}

/** Only a super admin may grant, change or act on the super admin role. */
function guardSuperAdmin(actorRole: string, ...roles: (string | undefined)[]) {
  if (actorRole !== 'super_admin' && roles.includes('super_admin')) throw new Error('Hanya Super Admin yang dapat mengelola Super Admin.')
}

async function sendInvite(email: string) {
  await getAuth().api.requestPasswordReset({ body: { email, redirectTo: `${ADMIN_URL}/reset-password` } })
}

export async function inviteUserAction(input: unknown) {
  return runAction({ user: ['create'] }, async ({ staff, actor }) => {
    const data = inviteSchema.parse(input)
    guardSuperAdmin(staff.role, data.role)
    const created = await getAuth().api.createUser({
      body: {
        email: data.email,
        name: data.name,
        role: data.role,
        // Never used: the invitee sets their own password from the emailed link.
        password: randomBytes(32).toString('base64url'),
        data: { emailVerified: false },
      },
      headers: await headers(),
    })
    await sendInvite(data.email)
    await recordAudit(actor, 'user.invite', { type: 'user', id: created.user.id, label: data.email }, { role: data.role })
    return { data: undefined, message: `Undangan dikirim ke ${data.email}.` }
  })
}

export async function resendInviteAction(userId: string) {
  return runAction({ user: ['update'] }, async ({ staff, actor }) => {
    const user = await targetUser(userId)
    guardSuperAdmin(staff.role, user.role)
    await sendInvite(user.email)
    await recordAudit(actor, 'user.reset-link', { type: 'user', id: userId, label: user.email })
    return { data: undefined, message: `Tautan atur kata sandi dikirim ke ${user.email}.` }
  })
}

export async function setRoleAction(userId: string, role: StaffRole) {
  return runAction({ user: ['set-role'] }, async ({ staff, actor }) => {
    if (userId === staff.id) throw new Error('Anda tidak dapat mengubah role akun sendiri.')
    if (!staffRoles.includes(role)) throw new Error('Role tidak valid')
    const user = await targetUser(userId)
    guardSuperAdmin(staff.role, user.role, role)
    await getAuth().api.setRole({ body: { userId, role }, headers: await headers() })
    await recordAudit(actor, 'user.role', { type: 'user', id: userId, label: user.email }, { from: user.role, to: role })
    return { data: undefined, message: 'Role diperbarui.' }
  })
}

export async function setBannedAction(userId: string, banned: boolean) {
  return runAction({ user: ['ban'] }, async ({ staff, actor }) => {
    if (userId === staff.id) throw new Error('Anda tidak dapat menonaktifkan akun sendiri.')
    const user = await targetUser(userId)
    guardSuperAdmin(staff.role, user.role)
    const h = await headers()
    if (banned) await getAuth().api.banUser({ body: { userId, banReason: 'Dinonaktifkan oleh administrator' }, headers: h })
    else await getAuth().api.unbanUser({ body: { userId }, headers: h })
    await recordAudit(actor, banned ? 'user.ban' : 'user.unban', { type: 'user', id: userId, label: user.email })
    return { data: undefined, message: banned ? 'Akun dinonaktifkan dan semua sesinya diakhiri.' : 'Akun diaktifkan kembali.' }
  })
}

export async function revokeSessionsAction(userId: string) {
  return runAction({ session: ['revoke'] }, async ({ staff, actor }) => {
    const user = await targetUser(userId)
    guardSuperAdmin(staff.role, user.role)
    await getAuth().api.revokeUserSessions({ body: { userId }, headers: await headers() })
    await recordAudit(actor, 'user.revoke-sessions', { type: 'user', id: userId, label: user.email })
    return { data: undefined, message: 'Semua sesi pengguna diakhiri.' }
  })
}

export async function resetTwoFactorAction(userId: string) {
  return runAction({ user: ['update'] }, async ({ staff, actor }) => {
    if (staff.role !== 'super_admin') throw new Error('Hanya Super Admin yang dapat mereset 2FA.')
    const user = await targetUser(userId)
    await resetStaffTwoFactor(userId)
    await recordAudit(actor, 'user.reset-2fa', { type: 'user', id: userId, label: user.email })
    return { data: undefined, message: '2FA direset. Pengguna harus mengaktifkannya lagi saat masuk.' }
  })
}

export async function removeUserAction(userId: string) {
  return runAction({ user: ['delete'] }, async ({ staff, actor }) => {
    if (userId === staff.id) throw new Error('Anda tidak dapat menghapus akun sendiri.')
    const user = await targetUser(userId)
    guardSuperAdmin(staff.role, user.role)
    await getAuth().api.removeUser({ body: { userId }, headers: await headers() })
    await recordAudit(actor, 'user.delete', { type: 'user', id: userId, label: user.email })
    return { data: undefined, message: 'Pengguna dihapus.' }
  })
}
