'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { Button } from '@df18/ui/components/button'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { authErrorMessage } from '@/components/auth/form-message'
import { Card, CardHeader, Pill } from '@/components/ui/card'
import { Field, Input } from '@/components/ui/field'
import { useToast } from '@/components/ui/toast'
import { revokeMySessionsAction } from '@/lib/actions/profile'
import { formatDateTime } from '@/lib/format'

type Session = { id: string; current: boolean; createdAt: string; updatedAt: string; ip: string | null; userAgent: string | null }

function browserName(ua: string | null) {
  if (!ua) return 'Perangkat tidak dikenal'
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser'
  const os = /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Linux/.test(ua) ? 'Linux' : ''
  return `${browser}${os ? ` · ${os}` : ''}`
}

export function ProfileForms({ name, email, sessions }: { name: string; email: string; sessions: Session[] }) {
  const toast = useToast()
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)
  const [codes, setCodes] = useState<string[] | null>(null)

  const run = async (key: string, fn: () => Promise<{ error?: unknown } | void>, ok: string) => {
    setBusy(key)
    const res = await fn()
    setBusy(null)
    if (res && 'error' in res && res.error) return toast(authErrorMessage(res.error as never), 'error')
    toast(ok)
    router.refresh()
    return true
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader title="Profil" />
        <form
          className="flex flex-col gap-4 p-5"
          onSubmit={(e) => {
            e.preventDefault()
            const value = String(new FormData(e.currentTarget).get('name')).trim()
            void run('name', () => staffAuthClient.updateUser({ name: value }), 'Nama diperbarui.')
          }}
        >
          <Field label="Nama" htmlFor="name">
            <Input id="name" name="name" defaultValue={name} minLength={2} required />
          </Field>
          <Field label="Email" hint="Hubungi administrator untuk mengganti email.">
            <Input value={email} readOnly disabled />
          </Field>
          <Button type="submit" className="self-start" disabled={busy === 'name'}>
            {busy === 'name' ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Simpan
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="Ganti kata sandi" description="Sesi di perangkat lain akan diakhiri." />
        <form
          className="flex flex-col gap-4 p-5"
          onSubmit={async (e) => {
            e.preventDefault()
            const form = e.currentTarget
            const data = new FormData(form)
            if (data.get('newPassword') !== data.get('confirm')) return toast('Konfirmasi kata sandi tidak sama.', 'error')
            const done = await run(
              'password',
              () =>
                staffAuthClient.changePassword({
                  currentPassword: String(data.get('currentPassword')),
                  newPassword: String(data.get('newPassword')),
                  revokeOtherSessions: true,
                }),
              'Kata sandi diganti.',
            )
            if (done) form.reset()
          }}
        >
          <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
          <Field label="Kata sandi saat ini" htmlFor="currentPassword">
            <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
          </Field>
          <Field label="Kata sandi baru" htmlFor="newPassword" hint="Minimal 12 karakter.">
            <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
          <Field label="Ulangi kata sandi baru" htmlFor="confirm">
            <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
          <Button type="submit" className="self-start" disabled={busy === 'password'}>
            {busy === 'password' ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Ganti kata sandi
          </Button>
        </form>
      </Card>

      <Card>
        <CardHeader title="Kode cadangan 2FA" description="Buat kode baru jika kode lama hilang atau hampir habis. Kode lama tidak berlaku lagi." />
        <form
          className="flex flex-col gap-4 p-5"
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy('codes')
            const { data, error } = await staffAuthClient.twoFactor.generateBackupCodes({ password: String(new FormData(e.currentTarget).get('password')) })
            setBusy(null)
            if (error) return toast(authErrorMessage(error), 'error')
            setCodes(data?.backupCodes ?? [])
            e.currentTarget.reset()
          }}
        >
          <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
          <Field label="Konfirmasi kata sandi" htmlFor="codes-password">
            <Input id="codes-password" name="password" type="password" autoComplete="current-password" required />
          </Field>
          <Button type="submit" variant="secondary" className="self-start" disabled={busy === 'codes'}>
            {busy === 'codes' ? <Loader2 className="animate-spin" aria-hidden /> : null}
            Buat kode baru
          </Button>
          {codes ? (
            <ul className="grid grid-cols-2 gap-2 rounded-xl bg-surface-2 p-4 font-mono text-sm">
              {codes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : null}
        </form>
      </Card>

      <Card>
        <CardHeader
          title="Sesi aktif"
          actions={
            sessions.length > 1 ? (
              <Button
                size="sm"
                variant="secondary"
                disabled={busy === 'others'}
                onClick={() =>
                  void run(
                    'others',
                    async () => {
                      const res = await revokeMySessionsAction({ others: true })
                      return res.ok ? undefined : { error: { message: res.error } }
                    },
                    'Sesi lain diakhiri.',
                  )
                }
              >
                Akhiri sesi lain
              </Button>
            ) : null
          }
        />
        <ul className="divide-y divide-line">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <span className="min-w-0">
                <span className="block text-fg">{browserName(s.userAgent)}</span>
                <span className="block text-xs text-subtle">
                  {s.ip ?? 'IP tidak diketahui'} · aktif {formatDateTime(s.updatedAt)}
                </span>
              </span>
              {s.current ? (
                <Pill tone="success">Sesi ini</Pill>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy === s.id}
                  onClick={() =>
                    void run(
                      s.id,
                      async () => {
                        const res = await revokeMySessionsAction({ only: s.id })
                        return res.ok ? undefined : { error: { message: res.error } }
                      },
                      'Sesi diakhiri.',
                    )
                  }
                >
                  Akhiri
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
