'use server'

import type { Locale } from '@df18/content'
import {
  attachmentErrorMessage,
  customerPriorities,
  MAX_ATTACHMENTS_PER_MESSAGE,
  MAX_MESSAGE_LENGTH,
  MAX_SUBJECT_LENGTH,
  type AttachmentErrorCode,
  type UploadedFile,
} from '@df18/ticketing'
import { normalizeTrackingId } from '@df18/ticketing/tracking'
import {
  addCustomerReply,
  closeByCustomer,
  deliverEmails,
  openTicket,
  reopenByCustomer,
  requestAccessLink,
  TicketError,
} from '@df18/ticketing/service'
import { redirect } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { after } from 'next/server'
import { z } from 'zod'
import { getCustomer } from '@/lib/customer-auth'
import { href, routes } from '@/lib/links'
import { accessAuthor, grantTicket, ticketAccess } from '@/lib/support/access'
import {
  captchaPassed,
  clientIp,
  errorsT,
  field,
  formLocale,
  invalid,
  optional,
  withinLimits,
} from '@/lib/support/action-utils'
import type { FormState } from '@/lib/support/form-state'

/**
 * Support ticket actions for guests and customers. Access to an existing ticket is re-checked on
 * every call (owner account or grant cookie); emails go out after the response.
 */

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

async function ticketErrorState(error: unknown, locale: Locale): Promise<FormState> {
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
async function uploadedFiles(form: FormData): Promise<UploadedFile[]> {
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

const ticketPage = (locale: Locale, trackingId: string, query: string) =>
  `${href(locale, routes.supportTicket(trackingId))}?${query}`

const ticketSchema = z.object({
  categoryId: z.string().regex(/^[a-f0-9]{24}$/, 'invalidCategory'),
  subject: z.string().min(5, 'tooShort').max(MAX_SUBJECT_LENGTH, 'tooLong'),
  message: z.string().min(10, 'tooShort').max(MAX_MESSAGE_LENGTH, 'tooLong'),
  priority: z.enum(customerPriorities).catch('medium'),
})

const guestSchema = z.object({
  name: z.string().min(2, 'tooShort').max(120, 'tooLong'),
  email: z.email('invalidEmail').max(254, 'tooLong'),
  company: z.string().max(160, 'tooLong').optional(),
  phone: z.string().max(40, 'tooLong').optional(),
  consent: z.literal('on', 'required'),
})

export async function createTicketAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const customer = await getCustomer()
  // Honeypot: people never fill the hidden field.
  if (!customer && field(form, 'website')) return { status: 'error', message: t('captcha') }

  const parsed = (customer ? ticketSchema : ticketSchema.extend(guestSchema.shape)).safeParse({
    categoryId: field(form, 'categoryId'),
    subject: field(form, 'subject'),
    message: field(form, 'message'),
    priority: field(form, 'priority'),
    name: field(form, 'name'),
    email: field(form, 'email').toLowerCase(),
    company: optional(form, 'company'),
    phone: optional(form, 'phone'),
    consent: form.get('consent') ?? undefined,
  })
  if (!parsed.success) return invalid(parsed.error, t, form)
  const data = parsed.data as z.infer<typeof ticketSchema> & Partial<z.infer<typeof guestSchema>>
  const requester = customer
    ? {
        name: customer.name,
        email: customer.email,
        company: customer.company || undefined,
        phone: customer.phone || undefined,
        customerId: customer.id,
      }
    : { name: data.name!, email: data.email!, company: data.company, phone: data.phone }

  const ip = await clientIp()
  const allowed = await withinLimits(
    customer
      ? [
          [`ticket:customer:${customer.id}`, 20, 3600],
          [`ticket:ip:${ip}`, 30, 3600],
        ]
      : [
          [`ticket:ip:${ip}`, 10, 3600],
          [`ticket:email:${requester.email}`, 5, 3600],
        ],
  )
  if (!allowed) return { status: 'error', message: t('rate') }
  if (!customer && !(await captchaPassed(form)))
    return { status: 'error', message: t('captcha'), resetCaptcha: true }

  let created: Awaited<ReturnType<typeof openTicket>>
  try {
    created = await openTicket({
      categoryId: data.categoryId,
      subject: data.subject,
      body: data.message,
      priority: data.priority,
      locale,
      channel: customer ? 'portal' : 'guest',
      requester,
      files: await uploadedFiles(form),
    })
  } catch (error) {
    return { ...(await ticketErrorState(error, locale)), resetCaptcha: !customer }
  }
  // This browser can open the ticket right away (and keeps access after signing out).
  await grantTicket(created.id)
  after(() => deliverEmails(created.emailIds))
  redirect(ticketPage(locale, created.trackingId, 'created=1'))
}

export async function replyAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const access = await ticketAccess({ id: field(form, 'ticketId') })
  if (!access) return { status: 'error', message: t('notFound') }
  const parsed = z
    .object({ message: z.string().min(1, 'required').max(MAX_MESSAGE_LENGTH, 'tooLong') })
    .safeParse({ message: field(form, 'message') })
  if (!parsed.success) return invalid(parsed.error, t, form)

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`reply:ticket:${access.ticket.id}`, 30, 3600],
      [`reply:ip:${ip}`, 60, 3600],
    ]))
  )
    return { status: 'error', message: t('rate') }

  let emailIds: string[]
  try {
    const result = await addCustomerReply(access.ticket.id, accessAuthor(access), {
      body: parsed.data.message,
      files: await uploadedFiles(form),
    })
    emailIds = result.emailIds
  } catch (error) {
    return ticketErrorState(error, locale)
  }
  after(() => deliverEmails(emailIds))
  redirect(ticketPage(locale, access.ticket.trackingId, 'notice=replied#latest'))
}

/** Close or reopen from the ticket page (plain form posts; the outcome is shown as a notice). */
async function changeTicket(form: FormData, change: 'close' | 'reopen') {
  const locale = formLocale(form)
  const access = await ticketAccess({ id: field(form, 'ticketId') })
  if (!access) redirect(href(locale, routes.support))
  let notice = change === 'close' ? 'closed' : 'reopened'
  try {
    const run = change === 'close' ? closeByCustomer : reopenByCustomer
    const { emailIds } = await run(access.ticket.id, accessAuthor(access))
    if (emailIds.length) after(() => deliverEmails(emailIds))
  } catch (error) {
    if (!(error instanceof TicketError)) console.error(`[support] ${change} failed`, error)
    notice = 'error'
  }
  redirect(ticketPage(locale, access.ticket.trackingId, `notice=${notice}`))
}

export async function closeTicketAction(form: FormData) {
  await changeTicket(form, 'close')
}

export async function reopenTicketAction(form: FormData) {
  await changeTicket(form, 'reopen')
}

export async function trackTicketAction(_prev: FormState, form: FormData): Promise<FormState> {
  const locale = formLocale(form)
  const t = await errorsT(locale)
  const parsed = z
    .object({
      trackingId: z.string().transform((v, ctx) => {
        const id = normalizeTrackingId(v)
        if (!id) ctx.addIssue({ code: 'custom', message: v ? 'invalidTrackingId' : 'required' })
        return id ?? ''
      }),
      email: z.email('invalidEmail').max(254, 'tooLong'),
    })
    .safeParse({ trackingId: field(form, 'trackingId'), email: field(form, 'email').toLowerCase() })
  if (!parsed.success) return invalid(parsed.error, t, form)
  const { trackingId, email } = parsed.data

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`track:ip:${ip}`, 10, 3600],
      [`track:email:${email}`, 5, 3600],
    ]))
  )
    return { status: 'error', message: t('rate') }
  if (!(await captchaPassed(form)))
    return { status: 'error', message: t('captcha'), resetCaptcha: true }

  try {
    // Same answer whether or not the pair matches a ticket.
    const emailIds = await requestAccessLink(trackingId, email)
    if (emailIds.length) after(() => deliverEmails(emailIds))
  } catch (error) {
    console.error('[support] access link request failed', error)
    return { status: 'error', message: t('generic'), resetCaptcha: true }
  }
  const s = await getTranslations({ locale, namespace: 'support.track' })
  return { status: 'success', message: s('sent') }
}
