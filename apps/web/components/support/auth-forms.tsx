'use client'

import { MailCheck } from 'lucide-react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { ReactNode } from 'react'
import {
  forgotPasswordAction,
  registerAction,
  resetPasswordAction,
  signInAction,
} from '@/lib/actions/support-auth'
import {
  Altcha,
  ConsentField,
  FormMessage,
  Honeypot,
  SubmitButton,
  TextField,
  useFormAction,
} from './form-kit'

type Locale = 'id' | 'en'

function SentCard({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-col items-start gap-4 rounded-2xl border border-success/40 bg-success/10 p-6"
    >
      <MailCheck className="size-7 text-success" aria-hidden />
      <p className="leading-relaxed text-fg">{children}</p>
    </div>
  )
}

export function LoginForm({
  locale,
  next,
  forgotHref,
}: {
  locale: Locale
  next?: string
  forgotHref: string
}) {
  const t = useTranslations('support.auth')
  const { state, formAction, pending, onSubmit } = useFormAction(signInAction)
  const err = state.fields ?? {}
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <TextField
        label={t('email')}
        name="email"
        type="email"
        required
        autoComplete="username"
        maxLength={254}
        error={err.email}
      />
      <div className="flex flex-col gap-2">
        <TextField
          label={t('password')}
          name="password"
          type="password"
          required
          autoComplete="current-password"
          maxLength={128}
          error={err.password}
        />
        <Link
          href={forgotHref}
          className="self-end text-xs text-primary underline-offset-4 hover:underline"
        >
          {t('forgotLink')}
        </Link>
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel={t('signingIn')} className="w-full">
        {t('loginSubmit')}
      </SubmitButton>
    </form>
  )
}

export function RegisterForm({ locale, privacyHref }: { locale: Locale; privacyHref: string }) {
  const t = useTranslations('support.auth')
  const { state, formAction, pending, onSubmit } = useFormAction(registerAction)
  const err = state.fields ?? {}
  if (state.status === 'success') return <SentCard>{state.message}</SentCard>
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />
      <TextField
        label={t('name')}
        name="name"
        required
        autoComplete="name"
        maxLength={120}
        error={err.name}
      />
      <TextField
        label={t('email')}
        name="email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        error={err.email}
      />
      <TextField
        label={t('password')}
        name="password"
        type="password"
        required
        autoComplete="new-password"
        minLength={10}
        maxLength={128}
        hint={t('passwordHint')}
        error={err.password}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t('company')}
          name="company"
          autoComplete="organization"
          maxLength={160}
          error={err.company}
        />
        <TextField
          label={t('phone')}
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
          error={err.phone}
        />
      </div>
      <ConsentField
        error={err.consent}
        label={t.rich('consent', {
          link: (chunks) => (
            <Link href={privacyHref} className="text-primary underline underline-offset-4">
              {chunks}
            </Link>
          ),
        })}
      />
      <Altcha locale={locale} reset={state.resetCaptcha ? state : null} />
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel={t('registering')} className="w-full">
        {t('registerSubmit')}
      </SubmitButton>
    </form>
  )
}

export function ForgotPasswordForm({ locale }: { locale: Locale }) {
  const t = useTranslations('support.auth')
  const { state, formAction, pending, onSubmit } = useFormAction(forgotPasswordAction)
  const err = state.fields ?? {}
  if (state.status === 'success') return <SentCard>{state.message}</SentCard>
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <TextField
        label={t('email')}
        name="email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        error={err.email}
      />
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel={t('sending')} className="w-full">
        {t('forgotSubmit')}
      </SubmitButton>
    </form>
  )
}

export function ResetPasswordForm({ locale, token }: { locale: Locale; token: string }) {
  const t = useTranslations('support.auth')
  const { state, formAction, pending, onSubmit } = useFormAction(resetPasswordAction)
  const err = state.fields ?? {}
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <TextField
        label={t('newPassword')}
        name="password"
        type="password"
        required
        autoComplete="new-password"
        minLength={10}
        maxLength={128}
        hint={t('passwordHint')}
        error={err.password}
      />
      <TextField
        label={t('confirmPassword')}
        name="confirm"
        type="password"
        required
        autoComplete="new-password"
        maxLength={128}
        error={err.confirm}
      />
      <FormMessage state={state} />
      <SubmitButton pending={pending} pendingLabel={t('saving')} className="w-full">
        {t('resetSubmit')}
      </SubmitButton>
    </form>
  )
}
