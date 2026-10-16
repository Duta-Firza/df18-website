import 'server-only'
import type { Locale } from '@df18/content'
import { consumeChallenge, hitRateLimit } from '@df18/db'
import {
  attachmentErrorMessage,
  MAX_ATTACHMENTS_PER_MESSAGE,
  type AttachmentErrorCode,
  type UploadedFile,
} from '@df18/ticketing'
import { TicketError } from '@df18/ticketing/service'
import { verifyCaptcha } from '@df18/security/captcha'
import { getClientIp } from '@df18/security/client-ip'
import { headers } from 'next/headers'
import { getTranslations } from 'next-intl/server'
import type { z } from 'zod'
import { isLocale } from '@/i18n/request'
import { href } from '@/lib/links'
import type { FormState } from './form-state'

/** Shared plumbing for the support portal's server actions. */

export const formLocale = (form: FormData): Locale => {
  const value = form.get('locale')
  return isLocale(value) ? value : 'id'
}

/** Trimmed string field ('' when missing). */
export const field = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

/** Optional string field: undefined when blank. */
export const optional = (form: FormData, name: string) => field(form, name) || undefined

export const errorsT = (locale: Locale) => getTranslations({ locale, namespace: 'support.errors' })

type ErrorsT = Awaited<ReturnType<typeof errorsT>>

/**
 * Zod issues → per-field messages. Schema messages are keys of `support.errors`; a field left blank
 * always reads "required".
 */
export function invalid(error: z.ZodError, t: ErrorsT, form?: FormData): FormState {
  const fields: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '')
    if (!key || fields[key]) continue
    if (form && !field(form, key) && key !== 'consent' && key !== 'categoryId') {
      fields[key] = t('required')
      continue
    }
    const known = [
      'required',
      'invalidEmail',
      'tooShort',
      'tooLong',
      'invalidTrackingId',
      'passwordTooShort',
      'passwordMismatch',
      'invalidCategory',
    ]
    fields[key] = t(known.includes(issue.message) ? (issue.message as 'required') : 'required')
  }
  return { status: 'error', message: t('validation'), fields }
}

export async function clientIp() {
  return getClientIp(await headers())
}

/** Count one hit on every bucket; false when any of them is over its limit. */
export async function withinLimits(buckets: [key: string, limit: number, windowSeconds: number][]) {
  const results = await Promise.all(
    buckets.map(([key, limit, windowSeconds]) =>
      hitRateLimit(`support:${key}`, { limit, windowSeconds }),
    ),
  )
  return results.every((r) => r.allowed)
}

/** Verify the ALTCHA payload and mark it as spent (replay protection). */
export async function captchaPassed(form: FormData) {
  const payload = form.get('altcha')
  const captcha = await verifyCaptcha(typeof payload === 'string' ? payload : null)
  return captcha.ok && (await consumeChallenge(captcha.id, captcha.expiresAt))
}

/**
 * Where to go after signing in: a support page from the `next` field, or the portal home.
 * Only same-site support paths are accepted (no open redirects).
 */
export function safeNext(value: FormDataEntryValue | null, locale: Locale) {
  if (typeof value === 'string' && /^\/(en\/)?support(\/[\w\-./]*)?(\?[\w=&%-]*)?$/.test(value))
    return value.includes('..') ? href(locale, '/support') : value
  return href(locale, '/support')
}

const attachmentCodes: readonly string[] = [
  'empty',
  'too_large',
  'too_many',
  'total_too_large',
  'type_not_allowed',
  'unrecognized',
  'infected',
  'scan_unavailable',
] satisfies AttachmentErrorCode[]

/**
 * Service errors → form state: attachment problems go to the `files` field (with the file name),
 * everything else is a form-level message.
 */
export async function ticketErrorState(error: unknown, locale: Locale): Promise<FormState> {
  const t = await errorsT(locale)
  if (!(error instanceof TicketError)) {
    console.error('[support] ticket action failed', error)
    return { status: 'error', message: t('generic') }
  }
  if (attachmentCodes.includes(error.code)) {
    const text = attachmentErrorMessage(error.code as AttachmentErrorCode, locale, error.detail)
    const message = error.file ? `${error.file}: ${text}` : text
    return { status: 'error', message, fields: { files: message } }
  }
  const key =
    {
      invalid_category: 'invalidCategory',
      closed: 'ticketClosed',
      validation: 'validation',
      not_found: 'notFound',
      forbidden: 'notFound',
    }[error.code as string] ?? 'generic'
  return { status: 'error', message: t(key) }
}

/**
 * Files from `<input type="file" name="files" multiple>`. An input left empty still posts one
 * zero-byte file, so empty files are dropped rather than reported.
 */
export async function uploadedFiles(form: FormData): Promise<UploadedFile[]> {
  const files = form
    .getAll('files')
    .filter((f): f is File => typeof f === 'object' && f !== null && 'arrayBuffer' in f)
    .filter((f) => f.size > 0)
  if (files.length > MAX_ATTACHMENTS_PER_MESSAGE) throw new TicketError('too_many')
  return Promise.all(
    files.map(async (f) => ({
      name: f.name,
      type: f.type,
      bytes: Buffer.from(await f.arrayBuffer()),
    })),
  )
}
