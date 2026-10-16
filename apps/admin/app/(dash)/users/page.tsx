import { can, roleLabels, staffRoles, type StaffRole } from '@df18/auth/permissions'
import { lastSeenByUser } from '@df18/db/admin'
import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { InviteUserButton } from '@/components/users/invite-user'
import { UserRowActions } from '@/components/users/user-row-actions'
import { Card, PageHeader, Pill, tableClass } from '@/components/ui/card'
import { getAuth, requireStaff } from '@/lib/auth'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Pengguna' }

export default async function UsersPage() {
  const staff = await requireStaff({ user: ['list'] })
  const [{ users }, lastSeen] = await Promise.all([
    getAuth().api.listUsers({ query: { limit: 500, sortBy: 'createdAt', sortDirection: 'asc' }, headers: await headers() }),
    lastSeenByUser(),
  ])
  const assignable = staffRoles.filter((r) => staff.role === 'super_admin' || r !== 'super_admin')
  const permissions = {
    invite: can(staff.role, { user: ['create'] }),
    setRole: can(staff.role, { user: ['set-role'] }),
    ban: can(staff.role, { user: ['ban'] }),
    revoke: can(staff.role, { session: ['revoke'] }),
    remove: can(staff.role, { user: ['delete'] }),
    reset2fa: staff.role === 'super_admin',
    resend: can(staff.role, { user: ['update'] }),
  }
  return (
    <>
      <PageHeader
        title="Pengguna"
        description="Akun staf yang dapat masuk ke admin. Semua akun wajib memakai verifikasi dua langkah."
        actions={permissions.invite ? <InviteUserButton roles={assignable.map((r) => ({ value: r, label: roleLabels[r].id }))} /> : null}
      />
      <Card className="overflow-x-auto">
        <table className={tableClass}>
          <thead>
            <tr>
              <th>Nama</th>
              <th>Role</th>
              <th>Status</th>
              <th>Aktivitas terakhir</th>
              <th className="text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const user = u as typeof u & { role?: string; banned?: boolean; twoFactorEnabled?: boolean }
              const role = (user.role ?? 'editor') as StaffRole
              const self = user.id === staff.id
              const locked = staff.role !== 'super_admin' && role === 'super_admin'
              return (
                <tr key={user.id}>
                  <td>
                    <span className="block font-medium text-fg">
                      {user.name} {self ? <span className="text-xs text-subtle">(Anda)</span> : null}
                    </span>
                    <span className="block text-xs text-subtle">{user.email}</span>
                  </td>
                  <td className="text-muted">{roleLabels[role]?.id ?? role}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {user.banned ? <Pill tone="danger">Nonaktif</Pill> : !user.emailVerified ? <Pill tone="warning">Diundang</Pill> : <Pill tone="success">Aktif</Pill>}
                      <Pill tone={user.twoFactorEnabled ? 'success' : 'neutral'}>{user.twoFactorEnabled ? '2FA aktif' : '2FA belum'}</Pill>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-muted">{lastSeen[user.id] ? formatDateTime(lastSeen[user.id]) : '—'}</td>
                  <td className="text-right">
                    {!self && !locked ? (
                      <UserRowActions
                        user={{ id: user.id, name: user.name, email: user.email, role, banned: Boolean(user.banned), invited: !user.emailVerified }}
                        roles={assignable.map((r) => ({ value: r, label: roleLabels[r].id }))}
                        permissions={permissions}
                      />
                    ) : (
                      <span className="text-xs text-subtle">{self ? 'Kelola di Profil' : '—'}</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
    </>
  )
}
