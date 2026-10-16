'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef } from 'react'
import { changePasswordAction, updateProfileAction } from '@/lib/actions/support-auth'
import { FormMessage, SubmitButton, TextField, useFormAction } from './form-kit'
import { fieldClass, labelClass } from './ui'

type Locale = 'id' | 'en'

export function ProfileForm({
  locale,
  profile,
}: {
  locale: Locale
  profile: { name: string; company: string; phone: string; locale: Locale }
}) {
  const t = useTranslations('support.account')
  const { state, formAction, pending, onSubmit } = useFormAction(updateProfileAction)
  const err = state.fields ?? {}
  const languageId = useId()
  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <TextField
        label={t('name')}
        name="name"
        required
        autoComplete="name"
        maxLength={120}
        defaultValue={profile.name}
        error={err.name}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label={t('company')}
          name="company"
          autoComplete="organization"
          maxLength={160}
          defaultValue={profile.company}
          error={err.company}
        />
        <TextField
          label={t('phone')}
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={40}
          defaultValue={profile.phone}
          error={err.phone}
        />
      </div>
      <div className={labelClass}>
        <label htmlFor={languageId}>{t('language')}</label>
        <select
          id={languageId}
          name="language"
          defaultValue={profile.locale}
          className={fieldClass}
        >
          <option value="id">Bahasa Indonesia</option>
          <option value="en">English</option>
        </select>
      </div>
      <FormMessage state={state} />
      <div>
        <SubmitButton pending={pending} pendingLabel={t('saving')} size="md">
          {t('save')}
        </SubmitButton>
      </div>
    </form>
  )
}

export function PasswordForm({ locale }: { locale: Locale }) {
  const t = useTranslations('support.account')
  const a = useTranslations('support.auth')
  const { state, formAction, pending, onSubmit } = useFormAction(changePasswordAction)
  const err = state.fields ?? {}
  const formRef = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (state.status === 'success') formRef.current?.reset()
  }, [state])
  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="locale" value={locale} />
      <TextField
        label={t('currentPassword')}
        name="current"
        type="password"
        required
        autoComplete="current-password"
        maxLength={128}
        error={err.current}
      />
      <TextField
        label={t('newPassword')}
        name="password"
        type="password"
        required
        autoComplete="new-password"
        minLength={10}
        maxLength={128}
        hint={a('passwordHint')}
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
      <div>
        <SubmitButton pending={pending} pendingLabel={t('saving')} size="md">
          {t('passwordSubmit')}
        </SubmitButton>
      </div>
    </form>
  )
}
