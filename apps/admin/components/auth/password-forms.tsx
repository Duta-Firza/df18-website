'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { Button } from '@df18/ui/components/button'
import { CheckCircle2, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Field, Input } from '@/components/ui/field'
import { authErrorMessage, FormError } from './form-message'

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    await staffAuthClient.requestPasswordReset({
      email: String(new FormData(event.currentTarget).get('email')),
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setPending(false)
    // Same response whether or not the account exists (no account enumeration).
    setSent(true)
  }
  if (sent) {
    return (
      <div className="flex flex-col gap-4 text-sm text-muted">
        <p className="flex items-start gap-2 text-fg">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          Jika email terdaftar, tautan pengaturan ulang telah dikirim. Periksa kotak masuk Anda.
        </p>
        <Link href="/login" className="text-primary hover:underline">
          Kembali ke halaman masuk
        </Link>
      </div>
    )
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required autoFocus />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Kirim tautan
      </Button>
      <Link href="/login" className="text-center text-sm text-muted hover:text-fg">
        Kembali
      </Link>
    </form>
  )
}

export function ResetPasswordForm({ token, invalid }: { token: string; invalid: boolean }) {
  const [error, setError] = useState<string | null>(invalid || !token ? 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.' : null)
  const [done, setDone] = useState(false)
  const [pending, setPending] = useState(false)
  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password !== form.get('confirm')) return setError('Konfirmasi kata sandi tidak sama.')
    setPending(true)
    setError(null)
    const { error } = await staffAuthClient.resetPassword({ newPassword: password, token })
    setPending(false)
    if (error) return setError(authErrorMessage(error))
    setDone(true)
  }
  if (done) {
    return (
      <div className="flex flex-col gap-4 text-sm">
        <p className="flex items-start gap-2 text-fg">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          Kata sandi tersimpan. Silakan masuk — Anda akan diminta mengaktifkan verifikasi dua langkah.
        </p>
        <Link href="/login" className="text-primary hover:underline">
          Masuk
        </Link>
      </div>
    )
  }
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Kata sandi baru" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required autoFocus disabled={!token} />
      </Field>
      <Field label="Ulangi kata sandi" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" minLength={12} required disabled={!token} />
      </Field>
      <FormError message={error} />
      <Button type="submit" size="lg" disabled={pending || !token}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Simpan kata sandi
      </Button>
      {!token || invalid ? (
        <Link href="/forgot-password" className="text-center text-sm text-primary hover:underline">
          Minta tautan baru
        </Link>
      ) : null}
    </form>
  )
}
