import {
  enqueueEmail,
  getEmail,
  markEmailFailed,
  markEmailSent,
  type OutgoingEmail,
} from '@df18/db'
import type { ReactElement } from 'react'
import { render, toPlainText } from 'react-email'
import { getTransport, isSmtpConfigured, mailFrom } from './transport'

export { isSmtpConfigured } from './transport'

/** Render a React email template to HTML + plain text. */
export async function renderEmail(element: ReactElement) {
  const html = await render(element)
  return { html, text: toPlainText(html) }
}

/** Store an email in the outbox; deliver it with `deliverEmail` (or let the outbox job retry). */
export async function queueEmail(
  email: Omit<OutgoingEmail, 'html' | 'text'> & { element: ReactElement },
) {
  const { element, ...rest } = email
  const rendered = await renderEmail(element)
  return enqueueEmail({ ...rest, ...rendered })
}

/** Try to send one queued email now. Failures are recorded for retry with backoff. */
export async function deliverEmail(id: string): Promise<boolean> {
  const mail = await getEmail(id)
  if (!mail || mail.status !== 'pending') return false
  try {
    // In production a missing SMTP config must not look like a delivered email: keep it queued.
    if (!isSmtpConfigured() && process.env.NODE_ENV === 'production')
      throw new Error('SMTP_URL is not configured')
    const info = await getTransport().sendMail({
      from: mailFrom(),
      to: mail.to,
      replyTo: mail.replyTo ?? undefined,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    })
    if (!isSmtpConfigured())
      console.info(
        `[email] SMTP_URL not set — logged instead of sent: "${mail.subject}" → ${mail.to.join(', ')}`,
      )
    await markEmailSent(id, info.messageId)
    return true
  } catch (error) {
    await markEmailFailed(
      id,
      error instanceof Error ? error.message : String(error),
      mail.attempts ?? 0,
    )
    return false
  }
}
