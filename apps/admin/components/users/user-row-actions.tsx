'use client'

import type { StaffRole } from '@df18/auth/permissions'
import { MoreHorizontal } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { useToast } from '@/components/ui/toast'
import type { ActionResult } from '@/lib/actions/helpers'
import {
  removeUserAction,
  resendInviteAction,
  resetTwoFactorAction,
  revokeSessionsAction,
  setBannedAction,
  setRoleAction,
} from '@/lib/actions/users'

type Perms = { setRole: boolean; ban: boolean; revoke: boolean; remove: boolean; reset2fa: boolean; resend: boolean }

export function UserRowActions({
  user,
  roles,
  permissions: p,
}: {
  user: { id: string; name: string; email: string; role: StaffRole; banned: boolean; invited: boolean }
  roles: { value: string; label: string }[]
  permissions: Perms
}) {
  const [pending, start] = useTransition()
  const toast = useToast()
  const router = useRouter()
  const run = (fn: () => Promise<ActionResult<unknown>>, confirm?: string) => {
    if (confirm && !window.confirm(confirm)) return
    start(async () => {
      const res = await fn()
      if (!res.ok) return toast(res.error, 'error')
      toast(res.message ?? 'Selesai.')
      router.refresh()
    })
  }
  const item = 'block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-2 disabled:opacity-50'
  return (
    <div className="flex items-center justify-end gap-2">
      {p.setRole ? (
        <select
          aria-label={`Role ${user.name}`}
          value={user.role}
          disabled={pending}
          onChange={(e) => run(() => setRoleAction(user.id, e.target.value as StaffRole))}
          className="rounded-lg border border-line bg-surface px-2 py-1 text-xs"
        >
          {roles.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      ) : null}
      <details className="relative">
        <summary aria-label={`Aksi untuk ${user.name}`} className="inline-flex size-8 cursor-pointer list-none items-center justify-center rounded-lg border border-line [&::-webkit-details-marker]:hidden">
          <MoreHorizontal className="size-4" />
        </summary>
        <div className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-line-strong bg-elevated p-1.5 text-left shadow-2xl">
          {p.resend ? (
            <button type="button" className={item} disabled={pending} onClick={() => run(() => resendInviteAction(user.id))}>
              {user.invited ? 'Kirim ulang undangan' : 'Kirim tautan reset kata sandi'}
            </button>
          ) : null}
          {p.revoke ? (
            <button type="button" className={item} disabled={pending} onClick={() => run(() => revokeSessionsAction(user.id), `Akhiri semua sesi ${user.name}?`)}>
              Akhiri semua sesi
            </button>
          ) : null}
          {p.reset2fa ? (
            <button type="button" className={item} disabled={pending} onClick={() => run(() => resetTwoFactorAction(user.id), `Reset 2FA ${user.name}? Ia harus mendaftarkan authenticator lagi.`)}>
              Reset 2FA
            </button>
          ) : null}
          {p.ban ? (
            <button type="button" className={item} disabled={pending} onClick={() => run(() => setBannedAction(user.id, !user.banned), user.banned ? undefined : `Nonaktifkan ${user.name}?`)}>
              {user.banned ? 'Aktifkan kembali' : 'Nonaktifkan akun'}
            </button>
          ) : null}
          {p.remove ? (
            <button type="button" className={`${item} text-danger`} disabled={pending} onClick={() => run(() => removeUserAction(user.id), `Hapus ${user.name} secara permanen?`)}>
              Hapus pengguna
            </button>
          ) : null}
        </div>
      </details>
    </div>
  )
}
