'use server'

import { consumeChallenge, createInquiry, getSettings, hitRateLimit } from '@df18/db'
import { deliverEmail, queueEmail } from '@df18/email'
import {
  InquiryAcknowledgement,
  InquiryNotification,
  inquiryAckSubject,
} from '@df18/email/templates/inquiry'
import { verifyCaptcha } from '@df18/security/captcha'
import { getClientIp } from '@df18/security/client-ip'
import { after } from 'next/server'
import { headers } from 'next/headers'
import { z } from 'zod'

export type InquiryState = {
  status: 'idle' | 'success' | 'error'
  code?: 'validation' | 'captcha' | 'rate' | 'generic'
  fields?: Partial<
    Record<'name' | 'email' | 'message' | 'consent', 'required' | 'invalidEmail' | 'tooShort'>
  >
}

const schema = z.object({
  name: z.string().trim().min(2, 'tooShort').max(120),
  company: z.string().trim().max(160).optional(),
  email: z.email('invalidEmail').trim().max(254),
  phone: z.string().trim().max(40).optional(),
  interest: z.string().trim().max(60).optional(),
  message: z.string().trim().min(10, 'tooShort').max(5000),
  consent: z.literal('on', 'required'),
  locale: z.enum(['id', 'en']).default('id'),
  sourcePath: z.string().max(300).optional(),
})

const blank = (v: FormDataEntryValue | null) => (typeof v === 'string' && v.trim() ? v : undefined)

/** Contact form handler: validation, rate limits, captcha + replay check, then inbox + emails. */
export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  // Honeypot: real users never fill this hidden field; bots get a silent "success".
  if (blank(form.get('website'))) return { status: 'success' }

  const parsed = schema.safeParse({
    name: form.get('name'),
    company: blank(form.get('company')),
    email: form.get('email'),
    phone: blank(form.get('phone')),
    interest: blank(form.get('interest')),
    message: form.get('message'),
    consent: form.get('consent') ?? undefined,
    locale: form.get('locale') ?? undefined,
    sourcePath: blank(form.get('sourcePath')),
  })
  if (!parsed.success) {
    const fields: InquiryState['fields'] = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<InquiryState['fields']>
      if (['name', 'email', 'message', 'consent'].includes(key)) {
        fields[key] = (
          ['invalidEmail', 'tooShort'].includes(issue.message) ? issue.message : 'required'
        ) as never
      }
    }
    return { status: 'error', code: 'validation', fields }
  }
  const data = parsed.data

  try {
    const ip = getClientIp(await headers())
    const [byIp, byEmail] = await Promise.all([
      hitRateLimit(`inquiry:ip:${ip}`, { limit: 5, windowSeconds: 3600 }),
      hitRateLimit(`inquiry:email:${data.email.toLowerCase()}`, { limit: 3, windowSeconds: 3600 }),
    ])
    if (!byIp.allowed || !byEmail.allowed) return { status: 'error', code: 'rate' }

    const captcha = await verifyCaptcha(blank(form.get('altcha')))
    if (!captcha.ok || !(await consumeChallenge(captcha.id, captcha.expiresAt)))
      return { status: 'error', code: 'captcha' }

    const { consent: _consent, ...inquiry } = data
    const id = await createInquiry(inquiry)
    const emailData = { ...inquiry, id }
    // Recipients are managed in the admin (site settings); INQUIRY_NOTIFY_TO is the fallback.
    const configured = (await getSettings()).notifications?.inquiryRecipients ?? []
    const notifyTo = configured.length
      ? configured
      : (process.env.INQUIRY_NOTIFY_TO ?? 'info@df18.co.id').split(',').map((s) => s.trim())
    const ids = await Promise.all([
      queueEmail({
        to: notifyTo,
        replyTo: data.email,
        subject: `[Inquiry] ${data.name}${data.company ? ` — ${data.company}` : ''}`,
        element: InquiryNotification(emailData),
        ref: { kind: 'inquiry', id },
      }),
      queueEmail({
        to: [data.email],
        subject: inquiryAckSubject(data.locale),
        element: InquiryAcknowledgement(emailData),
        ref: { kind: 'inquiry', id },
      }),
    ])
    // Send after the response; failures stay in the outbox and are retried by the outbox job.
    after(async () => {
      for (const emailId of ids) await deliverEmail(emailId)
    })
    return { status: 'success' }
  } catch (error) {
    console.error('[inquiry] submission failed', error)
    return { status: 'error', code: 'generic' }
  }
}
