import { describe, expect, it } from 'vitest'
import { incidentSubject, tlpCode, toIncidentDetails, toUtcIso } from './incident'
import { incidentReportSchema } from './incident-schema'

const valid = {
  name: 'Rina',
  email: 'rina@example.com',
  organization: 'PT Contoh',
  reportType: 'incident',
  incidentType: 'ransomware',
  occurredAt: '2026-10-16T08:30',
  timezone: 'WIB',
  detectedAt: '',
  ongoing: 'yes',
  impact: 'critical',
  tlp: 'amber',
  subject: 'Server file terenkripsi',
  description: 'Seluruh file di server file kantor pusat terenkripsi pagi ini.',
}

describe('incident reports', () => {
  it('converts local report times to UTC', () => {
    expect(toUtcIso('2026-10-16T08:30', 'WIB')).toBe('2026-10-16T01:30:00.000Z')
    expect(toUtcIso('2026-10-16T08:30', 'WIT')).toBe('2026-10-15T23:30:00.000Z')
    expect(toUtcIso('2026-10-16T08:30', 'UTC')).toBe('2026-10-16T08:30:00.000Z')
  })

  it('validates and normalizes a report', () => {
    const parsed = incidentReportSchema.parse(valid)
    expect(parsed.detectedAt).toBeUndefined()
    const details = toIncidentDetails(parsed)
    expect(details).toMatchObject({ occurredAt: '2026-10-16T01:30:00.000Z', occurredLocal: '2026-10-16T08:30', tlp: 'amber', impact: 'critical' })
    expect(incidentSubject(parsed)).toBe('[Ransomware] Server file terenkripsi')
    expect(tlpCode('amber_strict')).toBe('TLP:AMBER+STRICT')
  })

  it('requires the earlier tracking ID for updates and a description for "other"', () => {
    const update = incidentReportSchema.safeParse({ ...valid, reportType: 'update' })
    expect(update.success).toBe(false)
    expect(update.error?.issues[0]?.path).toEqual(['relatedTrackingId'])
    const other = incidentReportSchema.safeParse({ ...valid, incidentType: 'other' })
    expect(other.error?.issues[0]?.path).toEqual(['incidentTypeOther'])
    expect(incidentReportSchema.safeParse({ ...valid, occurredAt: '16/10/2026' }).success).toBe(false)
  })
})
