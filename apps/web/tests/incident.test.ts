import { describe, expect, it } from 'vitest'
import en from '@/messages/en.json'
import id from '@/messages/id.json'
import { formatWallTime } from '@/lib/support/format'
import { checkIncidentReport, incidentTimeIssues } from '@/lib/support/incident-fields'

const now = new Date('2026-10-16T05:00:00Z') // 12:00 WIB

const valid = {
  name: 'Budi Santoso',
  email: 'budi@example.co.id',
  organization: 'PT Contoh',
  reportType: 'incident',
  incidentType: 'phishing',
  occurredAt: '2026-10-16T08:30',
  timezone: 'WIB',
  ongoing: 'unknown',
  impact: 'medium',
  tlp: 'amber',
  subject: 'Phishing ke staf keuangan',
  description: 'Email palsu mengatasnamakan bank dikirim ke 12 staf keuangan pagi ini.',
}

const keys = (issues: Record<string, { key: string }>) =>
  Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.key]))

describe('checkIncidentReport', () => {
  it('accepts a complete report', () => {
    const { report, issues } = checkIncidentReport(valid, now)
    expect(issues).toEqual({})
    expect(report).toMatchObject({ incidentType: 'phishing', impact: 'medium', tlp: 'amber' })
  })

  it('reports every missing field, choices as "choose", conditional ones included', () => {
    const { report, issues } = checkIncidentReport(
      { reportType: 'update', incidentType: 'other', occurredAt: '', timezone: 'WIB' },
      now,
    )
    expect(report).toBeNull()
    expect(keys(issues)).toEqual({
      name: 'required',
      email: 'required',
      organization: 'required',
      relatedTrackingId: 'required',
      incidentTypeOther: 'required',
      occurredAt: 'required',
      ongoing: 'choose',
      impact: 'choose',
      tlp: 'choose',
      subject: 'required',
      description: 'required',
    })
  })

  it('gives lengths and formats as values', () => {
    const { issues } = checkIncidentReport(
      { ...valid, name: 'B', email: 'not-an-email', subject: 'Hi', occurredAt: '16/10/2026' },
      now,
    )
    expect(issues.name).toEqual({ key: 'tooShort', values: { min: 2 } })
    expect(issues.subject).toEqual({ key: 'tooShort', values: { min: 5 } })
    expect(issues.email).toEqual({ key: 'invalidEmail' })
    expect(issues.occurredAt).toEqual({ key: 'invalidDate' })
    expect(checkIncidentReport({ ...valid, subject: 'x'.repeat(201) }, now).issues.subject).toEqual(
      { key: 'tooLong', values: { max: 200 } },
    )
  })

  it('normalizes the earlier tracking ID of an update', () => {
    const update = { ...valid, reportType: 'update', relatedTrackingId: 'df 7k3m 9qx2' }
    expect(checkIncidentReport(update, now).report?.relatedTrackingId).toBe('DF-7K3M-9QX2')
    expect(
      keys(checkIncidentReport({ ...update, relatedTrackingId: 'DF-1234' }, now).issues),
    ).toEqual({ relatedTrackingId: 'invalidTrackingId' })
  })

  it('ignores conditional fields whose trigger is off', () => {
    const { report } = checkIncidentReport({ ...valid, incidentTypeOther: undefined }, now)
    expect(report?.incidentTypeOther).toBeUndefined()
  })

  it('rejects impossible and future times, and detection before the incident', () => {
    expect(
      keys(checkIncidentReport({ ...valid, occurredAt: '2026-02-31T10:00' }, now).issues),
    ).toEqual({ occurredAt: 'invalidDate' })
    // 12:30 WIB is 30 minutes ahead of "now"; the same wall time in UTC is long past.
    expect(
      keys(incidentTimeIssues({ occurredAt: '2026-10-16T12:30', timezone: 'WIB' }, now)),
    ).toEqual({ occurredAt: 'future' })
    expect(incidentTimeIssues({ occurredAt: '2026-10-16T04:30', timezone: 'UTC' }, now)).toEqual({})
    // A few minutes of clock skew are fine.
    expect(incidentTimeIssues({ occurredAt: '2026-10-16T12:03', timezone: 'WIB' }, now)).toEqual({})
    expect(
      keys(
        incidentTimeIssues(
          { occurredAt: '2026-10-16T08:30', detectedAt: '2026-10-16T08:00', timezone: 'WIB' },
          now,
        ),
      ),
    ).toEqual({ detectedAt: 'detectedBeforeOccurred' })
  })
})

describe('formatWallTime', () => {
  it('shows the time as entered, with its zone', () => {
    expect(formatWallTime('2026-10-15T09:30', 'WITA', 'id')).toBe('15 Okt 2026, 09.30 WITA')
    expect(formatWallTime('2026-10-15T23:05', 'UTC', 'en')).toBe('15 Oct 2026, 23:05 UTC')
    expect(formatWallTime('garbage', 'WIB', 'en')).toBe('garbage WIB')
  })
})

describe('messages', () => {
  const paths = (obj: Record<string, unknown>, prefix = ''): string[] =>
    Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === 'object'
        ? paths(v as Record<string, unknown>, `${prefix}${k}.`)
        : [`${prefix}${k}`],
    )

  it('Indonesian and English have the same keys', () => {
    expect(paths(id).sort()).toEqual(paths(en).sort())
  })
})
