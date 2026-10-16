import type { IncidentReport } from './incident-schema'
import { MAX_SUBJECT_LENGTH, type Locale, type TicketPriority } from './model'

/**
 * DF18-CSIRT incident reports (RFC 2350 §6: reporter identity, report type, incident time, incident
 * type, description with evidence) plus impact, affected assets, actions taken and TLP. Client-safe
 * lists, labels and helpers; the zod schema lives in `incident-schema.ts` (zod in a browser bundle trips
 * the strict CSP with its `new Function` probe).
 */

export const reportTypes = ['incident', 'vulnerability', 'update', 'information'] as const
export type ReportType = (typeof reportTypes)[number]

export const incidentTypes = [
  'web_defacement',
  'ddos',
  'malware',
  'ransomware',
  'phishing',
  'unauthorized_access',
  'data_breach',
  'vulnerability',
  'other',
] as const
export type IncidentType = (typeof incidentTypes)[number]

export const impactLevels = ['low', 'medium', 'high', 'critical'] as const satisfies readonly TicketPriority[]
export type ImpactLevel = (typeof impactLevels)[number]

/** Traffic Light Protocol 2.0 (FIRST). */
export const tlpLevels = ['clear', 'green', 'amber', 'amber_strict', 'red'] as const
export type TlpLevel = (typeof tlpLevels)[number]

/** Indonesian time zones (+ UTC), minutes east of UTC. */
export const reportTimezones = { WIB: 420, WITA: 480, WIT: 540, UTC: 0 } as const
export type ReportTimezone = keyof typeof reportTimezones

export const ongoingStates = ['yes', 'no', 'unknown'] as const
export type OngoingState = (typeof ongoingStates)[number]

type Labels<T extends string> = Record<T, Record<Locale, string>>

export const reportTypeLabels: Labels<ReportType> = {
  incident: { id: 'Insiden siber (sedang atau telah terjadi)', en: 'Cyber incident (ongoing or past)' },
  vulnerability: { id: 'Temuan kerentanan', en: 'Vulnerability report' },
  update: { id: 'Pembaruan laporan sebelumnya', en: 'Update to an earlier report' },
  information: { id: 'Informasi / indikasi ancaman', en: 'Threat information / indicators' },
}

export const incidentTypeLabels: Labels<IncidentType> = {
  web_defacement: { id: 'Web defacement', en: 'Web defacement' },
  ddos: { id: 'Serangan DDoS', en: 'DDoS attack' },
  malware: { id: 'Malware', en: 'Malware' },
  ransomware: { id: 'Ransomware', en: 'Ransomware' },
  phishing: { id: 'Phishing', en: 'Phishing' },
  unauthorized_access: { id: 'Akses tidak sah / intrusi', en: 'Unauthorized access / intrusion' },
  data_breach: { id: 'Kebocoran data', en: 'Data breach' },
  vulnerability: { id: 'Kerentanan sistem', en: 'System vulnerability' },
  other: { id: 'Lainnya', en: 'Other' },
}

export const impactLabels: Labels<ImpactLevel> = {
  low: { id: 'Rendah — tidak mengganggu layanan', en: 'Low — services unaffected' },
  medium: { id: 'Sedang — gangguan terbatas', en: 'Medium — limited disruption' },
  high: { id: 'Tinggi — layanan penting terganggu', en: 'High — important services disrupted' },
  critical: { id: 'Kritis — layanan utama lumpuh / data sensitif terdampak', en: 'Critical — core services down / sensitive data affected' },
}

export const tlpLabels: Labels<TlpLevel> = {
  clear: { id: 'TLP:CLEAR — boleh dibagikan ke publik', en: 'TLP:CLEAR — may be shared publicly' },
  green: { id: 'TLP:GREEN — dalam komunitas', en: 'TLP:GREEN — within the community' },
  amber: { id: 'TLP:AMBER — organisasi terkait saja', en: 'TLP:AMBER — involved organizations only' },
  amber_strict: { id: 'TLP:AMBER+STRICT — organisasi pelapor saja', en: 'TLP:AMBER+STRICT — reporting organization only' },
  red: { id: 'TLP:RED — penerima yang disebut saja', en: 'TLP:RED — named recipients only' },
}

export const tlpCode = (tlp: TlpLevel) => `TLP:${tlp === 'amber_strict' ? 'AMBER+STRICT' : tlp.toUpperCase()}`

export const ongoingLabels: Labels<OngoingState> = {
  yes: { id: 'Ya, masih berlangsung', en: 'Yes, still ongoing' },
  no: { id: 'Tidak', en: 'No' },
  unknown: { id: 'Belum diketahui', en: 'Unknown' },
}

/** Local "YYYY-MM-DDTHH:mm" in a report time zone → UTC ISO string. */
export function toUtcIso(local: string, timezone: ReportTimezone): string {
  const offset = reportTimezones[timezone]
  const sign = offset >= 0 ? '+' : '-'
  const hh = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0')
  const mm = String(Math.abs(offset) % 60).padStart(2, '0')
  return new Date(`${local}:00${sign}${hh}:${mm}`).toISOString()
}

/** Structured details stored on the ticket (`ticket.incident`). */
export type IncidentDetails = {
  reportType: ReportType
  relatedTrackingId?: string
  organization: string
  position?: string
  incidentType: IncidentType
  incidentTypeOther?: string
  /** As entered, plus the UTC instant. */
  occurredLocal: string
  occurredAt: string
  detectedLocal?: string
  detectedAt?: string
  timezone: ReportTimezone
  ongoing: OngoingState
  impact: ImpactLevel
  impactDescription?: string
  affectedAssets?: string
  actionsTaken?: string
  tlp: TlpLevel
}

export function toIncidentDetails(r: IncidentReport): IncidentDetails {
  return {
    reportType: r.reportType,
    relatedTrackingId: r.relatedTrackingId,
    organization: r.organization,
    position: r.position,
    incidentType: r.incidentType,
    incidentTypeOther: r.incidentType === 'other' ? r.incidentTypeOther : undefined,
    occurredLocal: r.occurredAt,
    occurredAt: toUtcIso(r.occurredAt, r.timezone),
    detectedLocal: r.detectedAt,
    detectedAt: r.detectedAt ? toUtcIso(r.detectedAt, r.timezone) : undefined,
    timezone: r.timezone,
    ongoing: r.ongoing,
    impact: r.impact,
    impactDescription: r.impactDescription,
    affectedAssets: r.affectedAssets,
    actionsTaken: r.actionsTaken,
    tlp: r.tlp,
  }
}

/** Human label of the incident type (with the free text for "other"). */
export function incidentTypeText(d: Pick<IncidentDetails, 'incidentType' | 'incidentTypeOther'>, locale: Locale = 'id') {
  return d.incidentType === 'other' && d.incidentTypeOther
    ? `${incidentTypeLabels.other[locale]}: ${d.incidentTypeOther}`
    : incidentTypeLabels[d.incidentType][locale]
}

/** Ticket subject prefix so incidents read well in queues: "[Ransomware] …". */
export function incidentSubject(r: Pick<IncidentReport, 'incidentType' | 'subject'>, locale: Locale = 'id') {
  const label = incidentTypeLabels[r.incidentType][locale]
  return r.subject.startsWith(`[${label}]`) ? r.subject : `[${label}] ${r.subject}`.slice(0, MAX_SUBJECT_LENGTH)
}
