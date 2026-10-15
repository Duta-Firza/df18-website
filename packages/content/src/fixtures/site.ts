import type {
  Certification,
  LogoItem,
  PostureLink,
  SiteSettings,
  Stat,
  ThreatItem,
  TickerItem,
} from '../types'

export const site: SiteSettings = {
  companyName: 'PT Duta Firza Mulia',
  brandName: 'DF18',
  tagline: { id: 'Protect. Monitor. Evolve.', en: 'Protect. Monitor. Evolve.' },
  description: {
    id: 'DF18 menghadirkan solusi Cyber Security, Digital Power, dan Core Banking yang terintegrasi untuk menjaga bisnis Anda tetap aman, bertenaga, dan andal.',
    en: 'DF18 delivers integrated Cyber Security, Digital Power, and Core Banking solutions that keep your business secure, powered, and resilient.',
  },
  address: {
    lines: [
      'Bakrie Tower, Lt. 18',
      'Jl. Epicentrum Utama Raya No. 2, Kuningan',
      'Setiabudi, Jakarta Selatan 12940',
    ],
    mapsUrl: 'https://maps.app.goo.gl/qEkP94kAG3NP45xR8',
  },
  phones: [
    { label: { id: 'Kantor', en: 'Office' }, value: '+62 21 3973 1540', href: 'tel:+622139731540' },
  ],
  emails: [
    { label: { id: 'Informasi umum', en: 'General enquiries' }, value: 'info@df18.co.id' },
    { label: { id: 'DF18-CSIRT', en: 'DF18-CSIRT' }, value: 'sirt@csirt.df18.co.id' },
  ],
  officeHours: { id: 'Senin–Jumat, 08.00–17.00 WIB', en: 'Monday–Friday, 08:00–17:00 WIB' },
  socHours: { id: 'SOC beroperasi 24/7', en: 'SOC operates 24/7' },
  csirt: {
    email: 'sirt@csirt.df18.co.id',
    pgpFingerprint: 'DE21 B636 5D54 6759 2468 CA73 E5ED 86CF 1777 B075',
    pgpKeyId: '0xE5ED86CF1777B075',
  },
}

/** Threat-intel shortcuts carried over from the old site's running text. */
export const ticker: TickerItem[] = [
  {
    label: 'Microsoft Security Update Guide',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability',
  },
  {
    label: 'Palo Alto Networks Security Advisories',
    source: 'PAN',
    href: 'https://security.paloaltonetworks.com/?severity=CRITICAL&severity=HIGH&severity=MEDIUM&sort=-date',
  },
  {
    label: 'External Attack Surface Test',
    source: 'SOCRadar',
    href: 'https://socradar.io/labs/external-attack-surface/',
  },
  { label: 'IOC Radar', source: 'SOCRadar', href: 'https://socradar.io/labs/app/ioc-radar' },
  {
    label: 'CISA Known Exploited Vulnerabilities',
    source: 'CISA',
    href: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
  },
]

export const partners: LogoItem[] = [
  { name: 'Kaspersky', logo: '/legacy/partners/kaspersky.svg', width: 160, height: 40 },
  { name: 'Positive Technologies', logo: '/legacy/partners/pt.png', width: 364, height: 138 },
  { name: 'Splunk', logo: '/legacy/partners/splunk.png', width: 2560, height: 1440 },
  { name: 'Rapid7', logo: '/legacy/partners/rapid7.png', width: 808, height: 300 },
  {
    name: 'CrowdStrike Falcon',
    logo: '/legacy/partners/crowdstrike-falcon.png',
    width: 495,
    height: 237,
  },
]

export const certifications: Certification[] = [
  {
    name: 'ISO/IEC 27001 — SGS',
    kind: 'company',
    logo: '/legacy/certifications/iso-27001-sgs.png',
    width: 300,
    height: 293,
    description: {
      id: 'Sistem Manajemen Keamanan Informasi tersertifikasi ISO/IEC 27001 oleh SGS.',
      en: 'Information Security Management System certified to ISO/IEC 27001 by SGS.',
    },
  },
  {
    name: 'Kaspersky MSSP B2B Partner',
    kind: 'partner',
    logo: '/legacy/certifications/kaspersky-partner-2.png',
    width: 300,
    height: 125,
    description: { id: 'Mitra MSSP resmi Kaspersky.', en: 'Official Kaspersky MSSP partner.' },
  },
  {
    name: 'Kaspersky XDR Specialization',
    kind: 'partner',
    logo: '/legacy/certifications/kaspersky-partner-1.png',
    width: 300,
    height: 175,
    description: {
      id: 'Spesialisasi Kaspersky Extended Detection and Response.',
      en: 'Kaspersky Extended Detection and Response specialization.',
    },
  },
  {
    name: 'Splunk Enterprise Security Certified Admin',
    kind: 'staff',
    logo: '/legacy/certifications/splunk-admin-security.png',
    width: 300,
    height: 300,
    description: { id: 'Sertifikasi tim analis.', en: 'Analyst team certification.' },
  },
  {
    name: 'Splunk Core Certified Power User',
    kind: 'staff',
    logo: '/legacy/certifications/splunk-power-user.png',
    width: 300,
    height: 292,
    description: { id: 'Sertifikasi tim analis.', en: 'Analyst team certification.' },
  },
  {
    name: 'EC-Council CEH',
    kind: 'staff',
    logo: '/legacy/certifications/ceh.png',
    width: 300,
    height: 248,
    description: { id: 'Certified Ethical Hacker.', en: 'Certified Ethical Hacker.' },
  },
  {
    name: 'OPSWAT Academy',
    kind: 'staff',
    logo: '/legacy/certifications/opswat.jpg',
    width: 300,
    height: 136,
    description: {
      id: 'Sertifikasi keamanan infrastruktur kritis.',
      en: 'Critical infrastructure protection certification.',
    },
  },
]

export const postureLinks: PostureLink[] = [
  {
    name: 'Qualys SSL Labs',
    logo: '/legacy/posture/qualys-ssl-labs.png',
    href: 'https://www.ssllabs.com/ssltest/analyze.html?d=df18.co.id',
    group: 'protocol',
    description: { id: 'Konfigurasi TLS/SSL', en: 'TLS/SSL configuration' },
  },
  {
    name: 'SecurityHeaders',
    href: 'https://securityheaders.com/?q=df18.co.id&followRedirects=on',
    group: 'protocol',
    description: { id: 'HTTP security headers', en: 'HTTP security headers' },
  },
  {
    name: 'Internet.nl',
    logo: '/legacy/posture/internet-nl.png',
    href: 'https://en.internet.nl/site/df18.co.id/3294917/',
    group: 'protocol',
    description: { id: 'Standar internet modern', en: 'Modern internet standards' },
  },
  {
    name: 'ImmuniWeb SSL',
    logo: '/legacy/posture/immuniweb-ssl.png',
    href: 'https://www.immuniweb.com/ssl/df18.co.id/WMK5UUcP/',
    group: 'protocol',
    description: { id: 'Kepatuhan SSL & PCI DSS', en: 'SSL & PCI DSS compliance' },
  },
  {
    name: 'ImmuniWeb WebSec',
    logo: '/legacy/posture/immuniweb-websec.png',
    href: 'https://www.immuniweb.com/websec/df18.co.id/1YrWcbfR/',
    group: 'protocol',
    description: { id: 'Keamanan aplikasi web', en: 'Web application security' },
  },
  {
    name: 'Domsignal',
    logo: '/legacy/posture/domsignal.png',
    href: 'https://domsignal.com/test/xgzlzesh04ntlvswtjg34qqa19sb1jtj',
    group: 'protocol',
    description: { id: 'DNS & protokol domain', en: 'DNS & domain protocols' },
  },
  {
    name: 'SecurityScorecard',
    logo: '/legacy/posture/securityscorecard.png',
    href: 'https://platform.securityscorecard.io/#/',
    group: 'vulnerability',
    description: { id: 'Rating risiko keamanan', en: 'Security risk rating' },
  },
  {
    name: 'Blacksight',
    logo: '/legacy/posture/blacksight.png',
    href: 'https://scanner.blacksight.io/',
    group: 'vulnerability',
    description: { id: 'Pemindaian kerentanan', en: 'Vulnerability scanning' },
  },
  {
    name: 'PageSpeed Insights',
    logo: '/legacy/posture/pagespeed-insights.png',
    href: 'https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fdf18.co.id%2F',
    group: 'performance',
    description: { id: 'Performa & Core Web Vitals', en: 'Performance & Core Web Vitals' },
  },
  {
    name: 'GTmetrix',
    logo: '/legacy/posture/gtmetrix.png',
    href: 'https://gtmetrix.com/',
    group: 'performance',
    description: { id: 'Analisis kecepatan halaman', en: 'Page speed analysis' },
  },
  {
    name: 'Pingdom',
    logo: '/legacy/posture/pingdom.png',
    href: 'https://tools.pingdom.com/#65cd31afe0000000',
    group: 'performance',
    description: { id: 'Uji waktu muat', en: 'Load time test' },
  },
]

/** Placeholder figures for design review only — replaced via the CMS before launch. */
export const stats: Stat[] = [
  { value: '24/7', label: { id: 'Pemantauan SOC', en: 'SOC monitoring' } },
  { value: 'ISO 27001', label: { id: 'Tersertifikasi SGS', en: 'Certified by SGS' } },
  { value: '00+', label: { id: 'Klien enterprise', en: 'Enterprise clients' }, placeholder: true },
  { value: '00+', label: { id: 'Proyek selesai', en: 'Projects delivered' }, placeholder: true },
]

/** Snapshot of the MSRC feed from the old Cyber News Room; replaced by the live aggregator in Phase 2. */
export const threatItems: ThreatItem[] = [
  {
    id: 'CVE-2026-97789',
    title: 'Remote Desktop Client Remote Code Execution Vulnerability',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-97789',
    publishedAt: '2026-10-13',
  },
  {
    id: 'CVE-2026-85928',
    title: 'Windows Volume Manager Extension Driver Remote Code Execution Vulnerability',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-85928',
    publishedAt: '2026-10-13',
  },
  {
    id: 'CVE-2026-100217',
    title: 'Windows Group Policy Elevation of Privilege Vulnerability',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-100217',
    publishedAt: '2026-10-13',
  },
  {
    id: 'CVE-2026-69955',
    title: 'Windows Client for NFS Information Disclosure Vulnerability',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-69955',
    publishedAt: '2026-10-13',
  },
  {
    id: 'CVE-2026-83884',
    title: 'Windows Human Interface Device Information Disclosure Vulnerability',
    source: 'MSRC',
    href: 'https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-83884',
    publishedAt: '2026-10-13',
  },
]
