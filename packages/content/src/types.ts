export const locales = ['id', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'id'

/** A value translated per locale. `id` is mandatory; `en` falls back to `id` when missing. */
export type Localized<T = string> = { id: T; en?: T }

export type PillarKey = 'cyber-security' | 'digital-power' | 'core-banking'

/** Icon names resolved to lucide icons by the web app (see apps/web/components/icon.tsx). */
export type IconName =
  | 'activity'
  | 'battery-charging'
  | 'bug'
  | 'building'
  | 'clipboard-check'
  | 'cpu'
  | 'database'
  | 'eye'
  | 'file-search'
  | 'fingerprint'
  | 'gauge'
  | 'git-merge'
  | 'graduation-cap'
  | 'headset'
  | 'landmark'
  | 'lock'
  | 'network'
  | 'plug-zap'
  | 'radar'
  | 'scan-search'
  | 'server-cog'
  | 'shield'
  | 'shield-check'
  | 'siren'
  | 'smartphone'
  | 'solar-panel'
  | 'sun'
  | 'workflow'
  | 'wrench'
  | 'zap'

export interface Feature {
  title: Localized
  description: Localized
}

export interface Faq {
  question: Localized
  answer: Localized
}

export interface ProcessStep {
  title: Localized
  description: Localized
}

export interface Pillar {
  key: PillarKey
  order: number
  icon: IconName
  name: Localized
  /** Short line under the name, e.g. on cards and in the mega-menu. */
  tagline: Localized
  /** 1–2 sentences for cards. */
  summary: Localized
  /** Paragraph for the pillar page hero. */
  intro: Localized
  /** 3–4 reasons to choose DF18 for this pillar. */
  highlights: Feature[]
  /** 4-step engagement approach. */
  approach: ProcessStep[]
  /** Drafted copy that DF18 still has to review. */
  draft?: boolean
}

export interface Service {
  pillar: PillarKey
  slug: string
  order: number
  icon: IconName
  name: Localized
  /** Hero headline on the service page. */
  headline: Localized
  /** 1–2 sentences for cards and meta description. */
  summary: Localized
  /** Body paragraphs on the service page. */
  body: Localized[]
  /** "What you get" items. */
  features: Feature[]
  /** Business outcomes / benefits as short bullet lines. */
  outcomes: Localized[]
  faqs: Faq[]
  /** Shown as a notice when copy references regulations or standards that DF18 must verify. */
  reviewNote?: Localized
  draft?: boolean
}

export interface SiteSettings {
  companyName: string
  brandName: string
  tagline: Localized
  description: Localized
  address: { lines: string[]; mapsUrl: string }
  phones: { label: Localized; value: string; href: string }[]
  emails: { label: Localized; value: string }[]
  officeHours: Localized
  socHours: Localized
  csirt: {
    email: string
    pgpFingerprint: string
    pgpKeyId: string
    /** ASCII-armored public key, served at /pgp-key.asc. */
    pgpPublicKey: string
  }
  /** Expiry for /.well-known/security.txt (RFC 9116), ISO date. */
  securityTxtExpires: string
  ticker: TickerItem[]
  stats: Stat[]
  notifications: {
    /** Who receives contact-form inquiries (managed in the admin). */
    inquiryRecipients: string[]
    /** Who hears about new tickets in categories without agents (empty → inquiryRecipients). */
    ticketRecipients?: string[]
  }
  /** Header links per site (the solutions mega-menu is generated from the pillars). */
  navigation?: {
    corporate: { label: Localized; path: string }[]
    csirt: { label: Localized; path: string }[]
  }
}

export interface TickerItem {
  label: string
  href: string
  source: string
}

export interface LogoItem {
  name: string
  logo: string
  width: number
  height: number
  href?: string
}

export interface Certification extends LogoItem {
  kind: 'company' | 'staff' | 'partner'
  description: Localized
}

export interface PostureLink {
  name: string
  logo?: string
  href: string
  group: 'protocol' | 'vulnerability' | 'performance'
  description: Localized
}

export interface Stat {
  value: string
  label: Localized
  /** True while the number is a placeholder that DF18 must replace via the CMS. */
  placeholder?: boolean
}

export interface RichDoc {
  type: 'doc'
  content: unknown[]
}

export interface Post {
  slug: string
  type: 'news' | 'insight' | 'advisory'
  title: Localized
  excerpt: Localized
  content: Localized<RichDoc>
  cover?: { src: string; alt: Localized; width: number; height: number }
  tags: string[]
  author: string
  publishedAt: string
  status: 'draft' | 'published'
}

export interface FeedSource {
  key: string
  name: string
  url: string
  /** Where items are shown: the corporate threat-intel page, the CSIRT feed, or both. */
  sites: ('corporate' | 'csirt')[]
  category: 'vulnerability' | 'threat' | 'strategy'
  active: boolean
}

export interface FeedItem {
  id: string
  source: string
  sourceName: string
  category: FeedSource['category']
  title: string
  link: string
  summary: string
  publishedAt: string
}
