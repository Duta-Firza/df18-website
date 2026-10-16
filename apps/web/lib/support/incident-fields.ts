import {
  reportTimezones,
  toUtcIso,
  type IncidentReport,
  type ReportTimezone,
} from '@df18/ticketing'
import {
  incidentReportSchema,
} from '@df18/ticketing/incident-schema'
import { normalizeTrackingId } from '@df18/ticketing/tracking'
import type { z } from 'zod'

/**
 * Field errors of the DF18-CSIRT incident form, as message keys of `incident.errors` (+ values).
 * Pure, so the server action and the unit tests share it.
 */

export type IncidentErrorKey =
  | 'required'
  | 'choose'
  | 'tooShort'
  | 'tooLong'
  | 'invalidEmail'
  | 'invalidDate'
  | 'invalidTrackingId'
  | 'future'
  | 'detectedBeforeOccurred'
  | 'consent'

export type FieldIssue = { key: IncidentErrorKey; values?: Record<string, number> }

/** Radio groups and selects: "choose an option" rather than "required". */
const choiceFields = new Set(['reportType', 'incidentType', 'timezone', 'ongoing', 'impact', 'tlp'])
const dateFields = new Set(['occurredAt', 'detectedAt'])

const isBlank = (value: unknown) =>
  value === undefined || value === null || (typeof value === 'string' && !value.trim())

/** Zod issues of `incidentReportSchema` → one message per field (the first issue wins). */
export function incidentFieldIssues(
  issues: readonly z.ZodError['issues'][number][],
  values: Record<string, unknown>,
): Record<string, FieldIssue> {
  const out: Record<string, FieldIssue> = {}
  for (const issue of issues) {
    const name = String(issue.path[0] ?? '')
    if (!name || out[name]) continue
    if (choiceFields.has(name)) out[name] = { key: 'choose' }
    else if (isBlank(values[name])) out[name] = { key: 'required' }
    else if (dateFields.has(name)) out[name] = { key: 'invalidDate' }
    else if (issue.code === 'too_small')
      out[name] = { key: 'tooShort', values: { min: Number(issue.minimum) } }
    else if (issue.code === 'too_big')
      out[name] = { key: 'tooLong', values: { max: Number(issue.maximum) } }
    else if (name === 'email') out[name] = { key: 'invalidEmail' }
    else out[name] = { key: 'required' }
  }
  // The schema's own conditional checks only run once every choice is valid; report them anyway.
  if (values.reportType === 'update' && isBlank(values.relatedTrackingId))
    out.relatedTrackingId ??= { key: 'required' }
  if (values.incidentType === 'other' && isBlank(values.incidentTypeOther))
    out.incidentTypeOther ??= { key: 'required' }
  return out
}

/** UTC milliseconds of a local "YYYY-MM-DDTHH:mm" in a report time zone; NaN for impossible dates. */
function instant(local: string, timezone: IncidentReport['timezone']) {
  // Date rolls "31 Feb" over to March; the round trip catches that.
  const wall = new Date(`${local}:00Z`)
  if (Number.isNaN(wall.getTime()) || wall.toISOString().slice(0, 16) !== local) return Number.NaN
  return Date.parse(toUtcIso(local, timezone))
}

/** Grace for clocks that run a little ahead of ours. */
const FUTURE_GRACE_MS = 5 * 60_000

/** Times that can't be right: impossible dates, the future, detection before the incident. */
export function incidentTimeIssues(
  report: Pick<IncidentReport, 'occurredAt' | 'detectedAt' | 'timezone'>,
  now = new Date(),
): Record<string, FieldIssue> {
  const out: Record<string, FieldIssue> = {}
  const limit = now.getTime() + FUTURE_GRACE_MS
  const occurred = instant(report.occurredAt, report.timezone)
  if (Number.isNaN(occurred)) out.occurredAt = { key: 'invalidDate' }
  else if (occurred > limit) out.occurredAt = { key: 'future' }
  if (report.detectedAt) {
    const detected = instant(report.detectedAt, report.timezone)
    if (Number.isNaN(detected)) out.detectedAt = { key: 'invalidDate' }
    else if (detected > limit) out.detectedAt = { key: 'future' }
    else if (!Number.isNaN(occurred) && detected < occurred)
      out.detectedAt = { key: 'detectedBeforeOccurred' }
  }
  return out
}

/**
 * Everything the form checks before a report goes to the service: the schema, the conditional
 * fields, believable times and a well-formed earlier tracking ID (normalized, e.g. "df 7k3m 9qx2").
 * `report` is set only when there are no issues.
 */
export function checkIncidentReport(
  values: Record<string, unknown>,
  now = new Date(),
): { report: IncidentReport | null; issues: Record<string, FieldIssue> } {
  const parsed = incidentReportSchema.safeParse(values)
  const issues: Record<string, FieldIssue> = parsed.success
    ? {}
    : incidentFieldIssues(parsed.error.issues, values)

  const timezone = values.timezone as ReportTimezone
  const timesValid =
    !issues.occurredAt &&
    !issues.detectedAt &&
    !issues.timezone &&
    Object.hasOwn(reportTimezones, timezone)
  if (timesValid)
    Object.assign(
      issues,
      incidentTimeIssues(
        {
          occurredAt: String(values.occurredAt),
          detectedAt: isBlank(values.detectedAt) ? undefined : String(values.detectedAt),
          timezone,
        },
        now,
      ),
    )

  let trackingId: string | null = null
  if (values.reportType === 'update' && !issues.relatedTrackingId) {
    trackingId = normalizeTrackingId(values.relatedTrackingId)
    if (!trackingId) issues.relatedTrackingId = { key: 'invalidTrackingId' }
  }

  if (!parsed.success || Object.keys(issues).length) return { report: null, issues }
  return {
    report: trackingId ? { ...parsed.data, relatedTrackingId: trackingId } : parsed.data,
    issues,
  }
}
