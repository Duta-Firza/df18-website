'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { Button } from '@df18/ui/components/button'
import { Loader2 } from 'lucide-react'
import { useState } from 'react'
import { Field, Input } from '@/components/ui/field'
import { authErrorMessage, FormError } from './form-message'

export function TwoFactorForm({ next }: { next: string }) {
  const [backup, setBackup] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const code = String(new FormData(event.currentTarget).get('code')).replace(/\s+/g, '')
    setPending(true)
    setError(null)
    const { error } = backup
      ? await staffAuthClient.twoFactor.verifyBackupCode({ code })
      : await staffAuthClient.twoFactor.verifyTotp({ code })
    setPending(false)
    if (error) return setError(authErrorMessage(error))
    window.location.assign(next)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label={backup ? 'Kode cadangan' : 'Kode authenticator'} htmlFor="code">
        <Input
          id="code"
          name="code"
          inputMode={backup ? 'text' : 'numeric'}
          autoComplete="one-time-code"
          pattern={backup ? undefined : '[0-9 ]{6,7}'}
          maxLength={backup ? 32 : 7}
          required
          autoFocus
          className="text-center font-mono text-lg tracking-[0.4em]"
        />
      </Field>
      <FormError message={error} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Verifikasi
      </Button>
      <button type="button" onClick={() => setBackup((v) => !v)} className="text-sm text-muted hover:text-fg">
        {backup ? 'Gunakan kode authenticator' : 'Gunakan kode cadangan'}
      </button>
    </form>
  )
}
