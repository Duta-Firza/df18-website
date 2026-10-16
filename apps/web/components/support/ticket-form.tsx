'use client'

import { customerPriorities } from '@df18/ticketing'
import { cn } from '@df18/ui/lib/cn'
import { UserRound } from 'lucide-react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useId } from 'react'
import { signOutAction } from '@/lib/actions/support-auth'
import { createTicketAction } from '@/lib/actions/support-tickets'
import {
  Altcha,
  AttachmentsField,
  ConsentField,
  FieldError,
  FormMessage,
  Honeypot,
  SubmitButton,
  TextField,
  useFormAction,
} from './form-kit'
import { fieldClass, labelClass } from './ui'

export type PortalCategoryOption = { id: string; name: string; description?: string }

const legend = 'mb-4 font-mono text-xs font-medium tracking-[0.18em] text-subtle uppercase'

/** New ticket form: guests also give contact details, consent and solve the captcha. */
export function TicketForm({
  locale,
  categories,
  defaultCategoryId,
  customer,
  privacyHref,
}: {
  locale: 'id' | 'en'
  categories: PortalCategoryOption[]
  defaultCategoryId?: string
  customer: { name: string; email: string } | null
  privacyHref: string
}) {
  const t = useTranslations('support.form')
  const { state, formAction, pending, onSubmit } = useFormAction(createTicketAction)
  const err = state.fields ?? {}
  const categoryId = useId()
  const urgencyId = useId()

  return (
    <div className="flex flex-col gap-6">
      {customer ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 px-4 py-3 text-sm text-muted">
          <p className="flex items-center gap-2">
            <UserRound className="size-4 shrink-0 text-primary" aria-hidden />
            <span>
              {t.rich('submittingAs', {
                name: customer.name,
                email: customer.email,
                b: (chunks) => <strong className="font-medium text-fg">{chunks}</strong>,
              })}
            </span>
          </p>
          <form action={signOutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className="text-xs text-primary underline underline-offset-4">
              {t('notYou')}
            </button>
          </form>
        </div>
      ) : null}

      <form action={formAction} onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
        <input type="hidden" name="locale" value={locale} />
        {customer ? null : <Honeypot />}

        {customer ? null : (
          <fieldset>
            <legend className={legend}>{t('yourDetails')}</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                label={t('name')}
                name="name"
                required
                autoComplete="name"
                maxLength={120}
                error={err.name}
              />
              <TextField
                label={t('company')}
                name="company"
                autoComplete="organization"
                maxLength={160}
                error={err.company}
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
                label={t('phone')}
                name="phone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                error={err.phone}
              />
            </div>
          </fieldset>
        )}

        <fieldset className="flex flex-col gap-5">
          <legend className={legend}>{t('request')}</legend>
          <div className={labelClass}>
            <label htmlFor={categoryId}>
              {t('category')}
              <span aria-hidden> *</span>
            </label>
            <select
              id={categoryId}
              name="categoryId"
              defaultValue={defaultCategoryId ?? ''}
              aria-required
              aria-invalid={Boolean(err.categoryId)}
              aria-describedby={err.categoryId ? `${categoryId}-error` : undefined}
              className={fieldClass}
            >
              <option value="" disabled>
                {t('categoryPlaceholder')}
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <FieldError id={`${categoryId}-error`} message={err.categoryId} />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend id={urgencyId} className="mb-2 text-sm font-medium text-fg">
              {t('urgency')}
            </legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {customerPriorities.map((p) => (
                <label
                  key={p}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm transition-colors',
                    'hover:border-primary/60 has-checked:border-primary has-checked:bg-primary/10 has-focus-visible:outline-2 has-focus-visible:outline-primary',
                  )}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={p}
                    defaultChecked={p === 'medium'}
                    className="mt-0.5 size-4 shrink-0 accent-primary"
                  />
                  <span className="flex flex-col gap-0.5">
                    <span className="font-medium text-fg">{t(`urgency_${p}`)}</span>
                    <span className="text-xs text-subtle">{t(`urgency_${p}_hint`)}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <TextField
            label={t('subject')}
            name="subject"
            required
            maxLength={200}
            autoComplete="off"
            error={err.subject}
          />
          <TextField
            label={t('message')}
            name="message"
            required
            multiline
            rows={8}
            maxLength={20000}
            hint={t('messageHint')}
            error={err.message}
          />
          <AttachmentsField label={t('attachments')} locale={locale} error={err.files} />
        </fieldset>

        {customer ? null : (
          <div className="flex flex-col gap-5">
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
          </div>
        )}

        <FormMessage state={state} />
        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton pending={pending} pendingLabel={t('submitting')}>
            {t('submit')}
          </SubmitButton>
          <p className="text-xs text-subtle">{t('requiredNote')}</p>
        </div>
      </form>
    </div>
  )
}
