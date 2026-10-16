'use client'

import 'altcha/altcha.css'
import {
  ACCEPT_ATTRIBUTE,
  acceptedTypesText,
  attachmentErrorMessage,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS_PER_MESSAGE,
} from '@df18/ticketing'
import { Button } from '@df18/ui/components/button'
import { cn } from '@df18/ui/lib/cn'
import { Loader2 } from 'lucide-react'
import {
  useActionState,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { idleState, type FormState } from '@/lib/support/form-state'
import { fieldClass, labelClass, Notice } from './ui'

/**
 * Client plumbing for the portal's forms: server actions through useActionState, keeping what the
 * user typed when the server answers with an error (React would otherwise reset the form). Without
 * JavaScript the same forms post natively to the same actions.
 */
export function useFormAction<S extends FormState = FormState>(
  action: (prev: S, form: FormData) => Promise<S>,
) {
  // S is a plain object type (never a promise), so Awaited<S> is S.
  const [state, formAction, pending] = useActionState<S, FormData>(
    action as (prev: Awaited<S>, form: FormData) => Promise<S>,
    idleState as Awaited<S>,
  )
  const [, startTransition] = useTransition()
  const onSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const submitter = (event.nativeEvent as SubmitEvent).submitter
      const data = new FormData(event.currentTarget, submitter)
      startTransition(() => formAction(data))
    },
    [formAction],
  )
  return { state, formAction, pending, onSubmit }
}

let altchaLoading: Promise<void> | null = null

/** The widget touches browser globals, so it loads client-side only (CSP-friendly external build). */
function loadAltcha() {
  altchaLoading ??= (async () => {
    await import('altcha/external')
    await Promise.all([import('altcha/i18n/id'), import('altcha/i18n/en')])
    globalThis.$altcha.algorithms.set('SHA-256', () => new Worker('/vendor/altcha/sha.js'))
  })()
  return altchaLoading
}

/** ALTCHA proof-of-work captcha; `reset` (any new truthy value) clears a spent solution. */
export function Altcha({ locale, reset }: { locale: 'id' | 'en'; reset?: unknown }) {
  const ref = useRef<HTMLElement & { reset?: () => void }>(null)
  useEffect(() => {
    void loadAltcha()
  }, [])
  useEffect(() => {
    if (reset) ref.current?.reset?.()
  }, [reset])
  return (
    <altcha-widget
      ref={ref}
      challenge="/api/altcha/challenge"
      name="altcha"
      language={locale}
      auto="onfocus"
      workers="2"
    />
  )
}

/** Hidden field real people never see or fill. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span id={id} className="text-xs font-normal text-danger">
      {message}
    </span>
  ) : null
}

type TextFieldProps = {
  label: ReactNode
  name: string
  error?: string
  hint?: ReactNode
  required?: boolean
  multiline?: boolean
  rows?: number
  className?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'name' | 'className' | 'required'>

/** Labelled input/textarea with hint and error wired up for assistive tech. */
export function TextField({
  label,
  name,
  error,
  hint,
  required,
  multiline,
  rows = 6,
  className,
  ...input
}: TextFieldProps) {
  const id = useId()
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(' ')
  const common = {
    id,
    name,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy || undefined,
    'aria-required': required || undefined,
    className: fieldClass,
  }
  return (
    <div className={cn(labelClass, className)}>
      <label htmlFor={id}>
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      {multiline ? (
        <textarea
          {...common}
          rows={rows}
          defaultValue={input.defaultValue as string | undefined}
          maxLength={input.maxLength}
          autoComplete={input.autoComplete}
          spellCheck={input.spellCheck}
        />
      ) : (
        <input {...input} {...common} />
      )}
      {hint ? (
        <span id={`${id}-hint`} className="text-xs font-normal text-subtle">
          {hint}
        </span>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

/**
 * Up to 5 attachments. Count and size are checked as soon as files are picked; the server checks the
 * actual bytes (type, size, malware) again.
 */
export function AttachmentsField({
  label,
  locale,
  error,
  hint,
}: {
  label: ReactNode
  locale: 'id' | 'en'
  error?: string
  /** Shown above the accepted types. */
  hint?: ReactNode
}) {
  const id = useId()
  const [warning, setWarning] = useState<string | null>(null)
  const message = warning ?? error
  return (
    <div className={labelClass}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name="files"
        type="file"
        multiple
        accept={ACCEPT_ATTRIBUTE}
        aria-invalid={Boolean(message)}
        aria-describedby={`${id}-hint${message ? ` ${id}-error` : ''}`}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? [])
          const big = files.find((f) => f.size > MAX_ATTACHMENT_BYTES)
          setWarning(
            files.length > MAX_ATTACHMENTS_PER_MESSAGE
              ? attachmentErrorMessage('too_many', locale)
              : big
                ? `${big.name}: ${attachmentErrorMessage('too_large', locale)}`
                : null,
          )
        }}
        className={cn(
          fieldClass,
          'cursor-pointer py-2.5 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface-2 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-fg hover:file:bg-elevated',
        )}
      />
      <span id={`${id}-hint`} className="text-xs font-normal text-subtle">
        {hint ? <span className="block">{hint}</span> : null}
        {acceptedTypesText(locale)}
      </span>
      <FieldError id={`${id}-error`} message={message ?? undefined} />
    </div>
  )
}

/** Required consent checkbox (the label carries the privacy policy link). */
export function ConsentField({ label, error }: { label: ReactNode; error?: string }) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label className="flex items-start gap-3 text-sm text-muted">
        <input
          name="consent"
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-primary"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        <span>{label}</span>
      </label>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

/** Form-level result message. */
export function FormMessage({ state }: { state: FormState }) {
  if (state.status === 'idle' || !state.message) return null
  return <Notice tone={state.status === 'success' ? 'success' : 'danger'}>{state.message}</Notice>
}

export function SubmitButton({
  pending,
  children,
  pendingLabel,
  className,
  variant,
  size = 'lg',
}: {
  pending: boolean
  children: ReactNode
  pendingLabel: ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'md' | 'lg'
}) {
  return (
    <Button
      type="submit"
      size={size}
      variant={variant}
      disabled={pending}
      aria-busy={pending || undefined}
      className={cn(pending && 'cursor-wait', className)}
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {pending ? pendingLabel : children}
    </Button>
  )
}
