import { z } from 'zod'
import { iconNames, localized, richDoc } from './blocks'

/**
 * Zod schemas for every editable collection. They validate admin writes and generate the admin
 * forms (via JSON Schema), so field names here are also form field names.
 */
const text = localized(z.string())
const icon = z.enum(iconNames)
const feature = z.object({ title: text, description: text })
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Gunakan huruf kecil, angka, dan tanda hubung')

export const pillarSchema = z.object({
  key: z.enum(['cyber-security', 'digital-power', 'core-banking']),
  order: z.number().int().min(0).default(0),
  icon,
  name: text,
  tagline: text,
  summary: text,
  intro: text,
  highlights: z.array(feature).default([]),
  approach: z.array(feature).default([]),
  draft: z.boolean().default(false),
})

export const serviceSchema = z.object({
  pillar: z.enum(['cyber-security', 'digital-power', 'core-banking']),
  slug,
  order: z.number().int().min(0).default(0),
  icon,
  name: text,
  headline: text,
  summary: text,
  body: z.array(text).default([]),
  features: z.array(feature).default([]),
  outcomes: z.array(text).default([]),
  faqs: z.array(z.object({ question: text, answer: text })).default([]),
  reviewNote: text.optional(),
  draft: z.boolean().default(false),
})

export const postSchema = z.object({
  slug,
  type: z.enum(['news', 'insight', 'advisory']).default('news'),
  title: text,
  excerpt: text,
  content: localized(richDoc),
  cover: z
    .object({ src: z.string(), alt: text, width: z.number().int(), height: z.number().int() })
    .optional(),
  tags: z.array(z.string()).default([]),
  author: z.string().default('DF18'),
})

const navItem = z.object({ label: text, path: z.string().min(1) })

export const settingsSchema = z.object({
  companyName: z.string(),
  brandName: z.string(),
  tagline: text,
  description: text,
  address: z.object({ lines: z.array(z.string()), mapsUrl: z.url() }),
  phones: z.array(z.object({ label: text, value: z.string(), href: z.string() })),
  emails: z.array(z.object({ label: text, value: z.email() })),
  officeHours: text,
  socHours: text,
  csirt: z.object({
    email: z.email(),
    pgpFingerprint: z.string(),
    pgpKeyId: z.string(),
    pgpPublicKey: z.string().includes('BEGIN PGP PUBLIC KEY BLOCK'),
  }),
  securityTxtExpires: z.iso.datetime(),
  ticker: z.array(z.object({ label: z.string(), source: z.string(), href: z.url() })),
  stats: z.array(z.object({ value: z.string(), label: text, placeholder: z.boolean().default(false) })),
  notifications: z.object({
    inquiryRecipients: z.array(z.email()).min(1),
    /** New tickets in categories without assigned agents (falls back to inquiryRecipients). */
    ticketRecipients: z.array(z.email()).default([]),
  }),
  navigation: z
    .object({
      corporate: z.array(navItem),
      csirt: z.array(navItem),
    })
    .optional(),
})

const logo = {
  name: z.string().min(1),
  logo: z.string(),
  width: z.number().int().min(1),
  height: z.number().int().min(1),
  href: z.string().optional(),
  order: z.number().int().default(0),
  active: z.boolean().default(true),
}

export const partnerSchema = z.object(logo)

export const certificationSchema = z.object({
  ...logo,
  kind: z.enum(['company', 'staff', 'partner']),
  description: text,
})

export const postureLinkSchema = z.object({
  name: z.string().min(1),
  logo: z.string().optional(),
  href: z.url(),
  group: z.enum(['protocol', 'vulnerability', 'performance']),
  description: text,
  order: z.number().int().default(0),
  active: z.boolean().default(true),
})

export const feedSourceSchema = z.object({
  key: slug,
  name: z.string().min(1),
  url: z.url(),
  sites: z.array(z.enum(['corporate', 'csirt'])).min(1),
  category: z.enum(['vulnerability', 'threat', 'strategy']),
  active: z.boolean().default(true),
})

export type PillarInput = z.input<typeof pillarSchema>
export type ServiceInput = z.input<typeof serviceSchema>
export type PostInput = z.input<typeof postSchema>
export type SettingsInput = z.input<typeof settingsSchema>
