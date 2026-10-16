import { z } from 'zod'
import {
  impactLevels,
  incidentTypes,
  ongoingStates,
  reportTimezones,
  reportTypes,
  tlpLevels,
  type ReportTimezone,
} from './incident'
import { MAX_MESSAGE_LENGTH, MAX_SUBJECT_LENGTH } from './model'

/** Server-side validation of the incident report form (see incident.ts for lists and labels). */
const localDateTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || undefined)

/** What the web form posts (validated again by the service). */
export const incidentReportSchema = z
  .object({
    // Reporter (RFC 2350 §6: identity)
    name: z.string().trim().min(2).max(120),
    email: z.email().trim().max(254),
    phone: optionalText(40),
    organization: z.string().trim().min(2).max(160),
    position: optionalText(120),
    // Report
    reportType: z.enum(reportTypes),
    relatedTrackingId: optionalText(20),
    incidentType: z.enum(incidentTypes),
    incidentTypeOther: optionalText(120),
    occurredAt: localDateTime,
    timezone: z.enum(Object.keys(reportTimezones) as [ReportTimezone, ...ReportTimezone[]]),
    detectedAt: localDateTime.optional().or(z.literal('').transform(() => undefined)),
    ongoing: z.enum(ongoingStates),
    impact: z.enum(impactLevels),
    impactDescription: optionalText(4000),
    affectedAssets: optionalText(4000),
    actionsTaken: optionalText(4000),
    tlp: z.enum(tlpLevels),
    subject: z.string().trim().min(5).max(MAX_SUBJECT_LENGTH),
    description: z.string().trim().min(20).max(MAX_MESSAGE_LENGTH),
  })
  .superRefine((v, ctx) => {
    if (v.reportType === 'update' && !v.relatedTrackingId)
      ctx.addIssue({ code: 'custom', path: ['relatedTrackingId'], message: 'required' })
    if (v.incidentType === 'other' && !v.incidentTypeOther)
      ctx.addIssue({ code: 'custom', path: ['incidentTypeOther'], message: 'required' })
  })
export type IncidentReportInput = z.input<typeof incidentReportSchema>
export type IncidentReport = z.output<typeof incidentReportSchema>
