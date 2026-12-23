'use client'

import 'altcha/altcha.css'
import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { CheckCircle2, Loader2, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'
import { submitInquiry, type InquiryState } from '@/lib/actions/inquiry'
import { track } from '@/lib/analytics'

export type ContactFormLabels = Record<
  | 'name'
  | 'company'
  | 'email'
  | 'phone'
  | 'interest'
  | 'message'
  | 'consent'
  | 'submit'
  | 'sending'
  | 'success'
  | 'errorGeneric'
  | 'errorCaptcha'
  | 'errorRate'
  | 'errorValidation'
  | 'required'
  | 'invalidEmail'
  | 'tooShort'
  | 'privacy'
  | 'csirtNote'
  | 'csirtLink',
  string
>

const initial: InquiryState = { status: 'idle' }

export function ContactFormClient({
  locale,
  labels,
  interests,
  privacyHref,
  csirtHref,
}: {
  locale: 'id' | 'en'
  labels: ContactFormLabels
  interests: { value: string; label: string }[]
  privacyHref: string
  csirtHref: string
}) {
  const [state, action, pending] = useActionState(submitInquiry, initial)
  const formRef = useRef<HTMLFormElement>(null)
  // Interest of the last submission (the form is gone once the success message shows).
  const interest = useRef('')

  useEffect(() => {
    // The widget touches browser globals, so load it client-side only. The CSP-friendly "external"
    // build has no inline styles/workers; its proof-of-work worker is served from our own origin.
    void (async () => {
      await import('altcha/external')
      await Promise.all([import('altcha/i18n/id'), import('altcha/i18n/en')])
      globalThis.$altcha.algorithms.set('SHA-256', () => new Worker('/vendor/altcha/sha.js'))
    })()
  }, [])

  useEffect(() => {
    if (state.status !== 'success') return
    formRef.current?.reset()
    track('contact_submitted', { interest: interest.current || 'general' })
  }, [state])

  if (state.status === 'success') {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-4 rounded-3xl border border-success/40 bg-success/10 p-8"
      >
        <CheckCircle2 className="size-8 text-success" aria-hidden />
        <p className="text-lg text-fg">{labels.success}</p>
      </div>
    )
  }

  const err = state.fields ?? {}
  const message =
    state.status === 'error'
      ? {
          validation: labels.errorValidation,
          captcha: labels.errorCaptcha,
          rate: labels.errorRate,
          generic: labels.errorGeneric,
        }[state.code ?? 'generic']
      : null
  const field =
    'w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-sm text-fg placeholder:text-subtle focus:border-primary focus:outline-none aria-invalid:border-danger'
  const label = 'flex flex-col gap-2 text-sm font-medium text-fg'
  const hint = (key: keyof NonNullable<InquiryState['fields']>) =>
    err[key] ? (
      <span id={`${key}-error`} className="text-xs font-normal text-danger">
        {labels[err[key]!]}
      </span>
    ) : null

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(e) => {
        interest.current = String(new FormData(e.currentTarget).get('interest') ?? '')
      }}
      noValidate
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="sourcePath" value="/contact" />
      {/* Honeypot, hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className={label}>
          {labels.name} *
          <input
            name="name"
            required
            autoComplete="name"
            className={field}
            aria-invalid={Boolean(err.name)}
            aria-describedby={err.name ? 'name-error' : undefined}
          />
          {hint('name')}
        </label>
        <label className={label}>
          {labels.company}
          <input name="company" autoComplete="organization" className={field} />
        </label>
        <label className={label}>
          {labels.email} *
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={field}
            aria-invalid={Boolean(err.email)}
            aria-describedby={err.email ? 'email-error' : undefined}
          />
          {hint('email')}
        </label>
        <label className={label}>
          {labels.phone}
          <input name="phone" type="tel" autoComplete="tel" className={field} />
        </label>
      </div>
      <label className={label}>
        {labels.interest}
        <select name="interest" className={field} defaultValue={interests[0]?.value}>
          {interests.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label className={label}>
        {labels.message} *
        <textarea
          name="message"
          required
          rows={6}
          className={field}
          aria-invalid={Boolean(err.message)}
          aria-describedby={err.message ? 'message-error' : undefined}
        />
        {hint('message')}
      </label>
      <label className="flex items-start gap-3 text-sm text-muted">
        <input
          name="consent"
          type="checkbox"
          required
          className="mt-0.5 size-4 accent-[var(--primary)]"
          aria-invalid={Boolean(err.consent)}
        />
        <span>
          {labels.consent.split(labels.privacy)[0]}
          <Link href={privacyHref} className="text-primary underline underline-offset-4">
            {labels.privacy}
          </Link>
          {labels.consent.split(labels.privacy)[1]}
          {hint('consent')}
        </span>
      </label>
      <altcha-widget
        challenge="/api/altcha/challenge"
        name="altcha"
        language={locale}
        auto="onfocus"
        workers="2"
      />
      {message ? (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-fg"
        >
          <TriangleAlert className="size-4 shrink-0 text-danger" aria-hidden />
          {message}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button type="submit" size="lg" disabled={pending} className={cn(pending && 'cursor-wait')}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
          {pending ? labels.sending : labels.submit}
        </Button>
        <p className="text-xs text-subtle">
          {labels.csirtNote}{' '}
          <Link href={csirtHref} className="text-danger underline underline-offset-4">
            {labels.csirtLink}
          </Link>
        </p>
      </div>
    </form>
  )
}
