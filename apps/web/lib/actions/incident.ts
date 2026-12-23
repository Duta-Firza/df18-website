'use server'

import { deliverEmails, submitIncidentReport } from '@df18/ticketing/service'
import { getTranslations } from 'next-intl/server'
import { after } from 'next/server'
import {
  captchaPassed,
  clientIp,
  field,
  formLocale,
  optional,
  ticketErrorState,
  uploadedFiles,
  withinLimits,
} from '@/lib/support/action-utils'
import type { IncidentFormState } from '@/lib/support/form-state'
import { checkIncidentReport } from '@/lib/support/incident-fields'

/**
 * DF18-CSIRT incident report (RFC 2350 §6) from the public form on the CSIRT site: honeypot →
 * validation → rate limits → captcha (single use) → ticket in the restricted CSIRT category, or an
 * update appended to the reporter's earlier report. Emails go out after the response.
 */
export async function submitIncidentAction(
  _prev: IncidentFormState,
  form: FormData,
): Promise<IncidentFormState> {
  const locale = formLocale(form)
  const t = await getTranslations({ locale, namespace: 'incident.errors' })
  // Honeypot: people never fill the hidden field.
  if (field(form, 'website')) return { status: 'error', message: t('captcha') }

  const reportType = field(form, 'reportType')
  const incidentType = field(form, 'incidentType')
  const values = {
    name: field(form, 'name'),
    email: field(form, 'email').toLowerCase(),
    phone: optional(form, 'phone'),
    organization: field(form, 'organization'),
    position: optional(form, 'position'),
    reportType: reportType || undefined,
    // Conditional fields only count when their trigger is selected.
    relatedTrackingId: reportType === 'update' ? field(form, 'relatedTrackingId') : undefined,
    incidentType: incidentType || undefined,
    incidentTypeOther: incidentType === 'other' ? field(form, 'incidentTypeOther') : undefined,
    occurredAt: field(form, 'occurredAt'),
    timezone: field(form, 'timezone') || undefined,
    detectedAt: optional(form, 'detectedAt'),
    ongoing: field(form, 'ongoing') || undefined,
    impact: field(form, 'impact') || undefined,
    impactDescription: optional(form, 'impactDescription'),
    affectedAssets: optional(form, 'affectedAssets'),
    actionsTaken: optional(form, 'actionsTaken'),
    tlp: field(form, 'tlp') || undefined,
    subject: field(form, 'subject'),
    description: field(form, 'description'),
  }

  const { report, issues } = checkIncidentReport(values)
  if (form.get('consent') !== 'on') issues.consent = { key: 'consent' }
  if (!report || Object.keys(issues).length) {
    const fields = Object.fromEntries(
      Object.entries(issues).map(([name, issue]) => [name, t(issue.key, issue.values)]),
    )
    return { status: 'error', message: t('validation'), fields }
  }

  const ip = await clientIp()
  if (
    !(await withinLimits([
      [`incident:ip:${ip}`, 10, 3600],
      [`incident:email:${report.email}`, 5, 3600],
    ]))
  )
    return { status: 'error', message: t('rate') }
  if (!(await captchaPassed(form)))
    return { status: 'error', message: t('captcha'), resetCaptcha: true }

  let result: Awaited<ReturnType<typeof submitIncidentReport>>
  try {
    result = await submitIncidentReport(report, { locale, files: await uploadedFiles(form) })
  } catch (error) {
    return { ...(await ticketErrorState(error, locale)), resetCaptcha: true }
  }
  const emailIds = result.emailIds
  after(() => deliverEmails(emailIds))
  return {
    status: 'success',
    report: {
      kind: result.kind,
      trackingId: result.trackingId,
      email: report.email,
      impact: report.impact,
      // An update only proves knowledge of a tracking ID and an email address, not access to the
      // mailbox: its private link stays in the original confirmation email.
      accessUrl: result.kind === 'new' ? result.accessUrl : undefined,
    },
  }
}
