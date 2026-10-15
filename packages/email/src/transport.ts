import nodemailer, { type Transporter } from 'nodemailer'

let transporter: Transporter | undefined

/**
 * SMTP transport from env: SMTP_URL (e.g. smtps://user:pass@email-smtp.ap-southeast-3.amazonaws.com:465).
 * Without SMTP_URL, mail is rendered and logged instead of sent (development).
 */
export function getTransport(): Transporter {
  transporter ??= process.env.SMTP_URL
    ? nodemailer.createTransport(process.env.SMTP_URL)
    : nodemailer.createTransport({ jsonTransport: true })
  return transporter
}

export const isSmtpConfigured = () => Boolean(process.env.SMTP_URL)

export function mailFrom() {
  return process.env.MAIL_FROM ?? 'DF18 <no-reply@df18.co.id>'
}
