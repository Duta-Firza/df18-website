/**
 * Pages linked from the navigation but built in later phases (rendered as placeholders in Phase 1).
 */
export const plannedPages: Record<string, { phase: number; id: string; en: string }> = {
  about: { phase: 2, id: 'Tentang Kami', en: 'About' },
  csirt: { phase: 2, id: 'DF18-CSIRT', en: 'DF18-CSIRT' },
  'csirt/rfc2350': { phase: 2, id: 'RFC 2350', en: 'RFC 2350' },
  'csirt/report-incident': { phase: 5, id: 'Lapor Insiden', en: 'Report an incident' },
  newsroom: { phase: 2, id: 'Insight & Newsroom', en: 'Insights & Newsroom' },
  'threat-intel': { phase: 2, id: 'Threat Intelligence', en: 'Threat Intelligence' },
  trust: { phase: 2, id: 'Trust Center', en: 'Trust Center' },
  contact: { phase: 2, id: 'Kontak', en: 'Contact' },
  support: { phase: 4, id: 'Support & Ticketing', en: 'Support & Ticketing' },
  'privacy-policy': { phase: 2, id: 'Kebijakan Privasi', en: 'Privacy Policy' },
  terms: { phase: 2, id: 'Syarat & Ketentuan', en: 'Terms & Conditions' },
}
