'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { Button } from '@df18/ui/components/button'
import { Copy, Download, Loader2 } from 'lucide-react'
import QRCode from 'qrcode'
import { useState } from 'react'
import { Field, Input } from '@/components/ui/field'
import { authErrorMessage, FormError } from './form-message'

type Step = { kind: 'password' } | { kind: 'scan'; uri: string; qr: string; secret: string; backupCodes: string[] } | { kind: 'codes'; backupCodes: string[] }

/** Enrol TOTP: confirm password → scan QR → verify a code → save backup codes. */
export function SetupTwoFactor({ email }: { email: string }) {
  const [step, setStep] = useState<Step>({ kind: 'password' })
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const { data, error } = await staffAuthClient.twoFactor.enable({ password: String(new FormData(event.currentTarget).get('password')) })
    setPending(false)
    if (error || !data || data.method !== 'totp') return setError(authErrorMessage(error))
    const secret = new URL(data.totpURI).searchParams.get('secret') ?? ''
    const qr = await QRCode.toDataURL(data.totpURI, { margin: 1, width: 220, color: { dark: '#060b15', light: '#ffffff' } })
    setStep({ kind: 'scan', uri: data.totpURI, qr, secret, backupCodes: data.backupCodes })
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step.kind !== 'scan') return
    setPending(true)
    setError(null)
    const code = String(new FormData(event.currentTarget).get('code')).replace(/\s+/g, '')
    const { error } = await staffAuthClient.twoFactor.verifyTotp({ code })
    setPending(false)
    if (error) return setError(authErrorMessage(error))
    setStep({ kind: 'codes', backupCodes: step.backupCodes })
  }

  if (step.kind === 'password') {
    return (
      <form onSubmit={start} className="flex flex-col gap-4">
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <Field label="Konfirmasi kata sandi" htmlFor="password">
          <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        </Field>
        <FormError message={error} />
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Lanjut
        </Button>
      </form>
    )
  }

  if (step.kind === 'scan') {
    return (
      <form onSubmit={verify} className="flex flex-col gap-5">
        <ol className="flex flex-col gap-1 text-sm text-muted">
          <li>1. Pindai kode QR dengan aplikasi authenticator.</li>
          <li>2. Masukkan kode 6 digit yang muncul.</li>
        </ol>
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={step.qr} alt="Kode QR untuk aplikasi authenticator" width={220} height={220} className="rounded-xl" />
        </div>
        <details className="text-sm text-muted">
          <summary className="cursor-pointer">Tidak bisa memindai? Masukkan kunci secara manual</summary>
          <code className="mt-2 block rounded-lg bg-surface-2 p-3 font-mono text-xs break-all text-fg">{step.secret}</code>
        </details>
        <Field label="Kode authenticator" htmlFor="code">
          <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus className="text-center font-mono text-lg tracking-[0.4em]" />
        </Field>
        <FormError message={error} />
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          Aktifkan
        </Button>
      </form>
    )
  }

  const text = step.backupCodes.join('\n')
  return (
    <div className="flex flex-col gap-5">
      <p className="rounded-lg border border-power/40 bg-power/10 p-3 text-sm text-fg">
        Simpan kode cadangan ini di tempat aman. Setiap kode hanya bisa dipakai sekali jika Anda kehilangan akses ke authenticator.
      </p>
      <ul className="grid grid-cols-2 gap-2 rounded-xl bg-surface-2 p-4 font-mono text-sm">
        {step.backupCodes.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" onClick={() => navigator.clipboard.writeText(text)}>
          <Copy aria-hidden /> Salin
        </Button>
        <a
          className="inline-flex items-center gap-2 rounded-xl border border-line-strong px-4 text-sm font-medium"
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(`Kode cadangan Admin DF18 (${email})\n\n${text}\n`)}`}
          download="df18-admin-backup-codes.txt"
        >
          <Download className="size-4" aria-hidden /> Unduh
        </a>
      </div>
      <Button
        type="button"
        size="lg"
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load so the session change reaches every server component and the router cache resets
        onClick={() => window.location.assign('/')}
      >
        Saya sudah menyimpannya — lanjut ke dashboard
      </Button>
    </div>
  )
}
