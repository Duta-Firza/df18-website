'use client'

import { staffAuthClient } from '@df18/auth/staff-client'
import { Button } from '@df18/ui/components/button'
import { Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Field, Input } from '@/components/ui/field'
import { authErrorMessage, FormError } from './form-message'

export function LoginForm({ next, banned }: { next: string; banned: boolean }) {
  const [error, setError] = useState<string | null>(banned ? 'Akun Anda dinonaktifkan. Hubungi administrator.' : null)
  const [pending, setPending] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const { data, error } = await staffAuthClient.signIn.email({
      email: String(form.get('email')),
      password: String(form.get('password')),
    })
    setPending(false)
    if (error) return setError(authErrorMessage(error))
    if (data && 'twoFactorRedirect' in data && data.twoFactorRedirect) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load so the session change reaches every server component and the router cache resets
      return window.location.assign(`/two-factor?next=${encodeURIComponent(next)}`)
    }
    window.location.assign(next)
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Kata sandi" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormError message={error} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
        Masuk
      </Button>
      <Link href="/forgot-password" className="text-center text-sm text-muted hover:text-fg">
        Lupa kata sandi?
      </Link>
    </form>
  )
}
