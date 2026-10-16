import { z } from 'zod'

/**
 * Page blocks. A CMS page is an ordered list of blocks; each block type has a zod schema that
 * validates stored data and (from Phase 3) drives the admin editor form.
 */

export const localized = <T extends z.ZodType>(schema: T) =>
  z.object({ id: schema, en: schema.optional() })
const text = localized(z.string())

export const iconNames = [
  'activity',
  'battery-charging',
  'bug',
  'building',
  'clipboard-check',
  'cpu',
  'database',
  'eye',
  'file-search',
  'fingerprint',
  'gauge',
  'git-merge',
  'graduation-cap',
  'headset',
  'landmark',
  'lock',
  'network',
  'plug-zap',
  'radar',
  'scan-search',
  'server-cog',
  'shield',
  'shield-check',
  'siren',
  'smartphone',
  'solar-panel',
  'sun',
  'workflow',
  'wrench',
  'zap',
] as const
const icon = z.enum(iconNames)

/** Link target: an internal canonical path (e.g. `/contact`, `/csirt/rfc2350`) or an absolute URL. */
const link = z.object({
  label: text,
  href: z.string().min(1),
  variant: z.enum(['primary', 'secondary', 'danger', 'ghost']).default('primary'),
})

const heading = z.object({
  eyebrow: text.optional(),
  title: text,
  description: text.optional(),
})

/** Tiptap/ProseMirror JSON document. */
export const richDoc = z.object({ type: z.literal('doc'), content: z.array(z.any()).default([]) })

export const blockSchemas = {
  /** Home hero with the animated logo composition. */
  hero: z.object({
    eyebrow: text,
    titleLead: text,
    titleHighlight: text,
    description: text,
    actions: z.array(link).default([]),
  }),
  /** Inner-page hero. */
  pageHero: heading.extend({
    actions: z.array(link).default([]),
    draft: z.boolean().default(false),
    /** Decorative visual on the right (large screens): none, or the logo emblem with orbit rings. */
    visual: z.enum(['none', 'emblem']).default('none'),
  }),
  /** Long-form content (legal pages, RFC 2350, articles). */
  richText: z.object({
    content: localized(richDoc),
    toc: z.boolean().default(false),
  }),
  /** Header strip for formal documents: version, dates, canonical location. */
  documentMeta: z.object({
    items: z.array(z.object({ label: text, value: text })),
  }),
  /** The three pillars with their services (data from the pillars/services collections). */
  pillarGrid: heading,
  /** Grid of icon + title + description items, optionally next to the stats panel. */
  featureGrid: heading.extend({
    items: z.array(z.object({ icon, title: text, description: text, href: z.string().optional() })),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(2),
    withStats: z.boolean().default(false),
  }),
  /** Key figures. Hidden on the public site while empty. */
  stats: heading.partial({ title: true }).extend({
    items: z.array(
      z.object({ value: z.string(), label: text, placeholder: z.boolean().default(false) }),
    ),
    note: text.optional(),
  }),
  /** Bento of featured services. */
  serviceBento: heading.extend({
    services: z.array(z.object({ pillar: z.string(), slug: z.string() })),
  }),
  /** DF18-CSIRT call-out with incident types and contact card. */
  csirtCallout: heading.extend({
    incidentTypes: z.array(z.string()).default([]),
    actions: z.array(link).default([]),
  }),
  /** Certifications and partner logos (data from collections). */
  trust: heading,
  /** Public security-posture test links (data from collection). */
  posture: heading.extend({
    groups: z.object({ protocol: text, vulnerability: text, performance: text }),
  }),
  /** Aggregated threat-intel feed items. */
  threatFeed: heading.extend({
    limit: z.number().int().min(1).max(100).default(5),
    layout: z.enum(['compact', 'full']).default('compact'),
  }),
  /** Latest newsroom posts. */
  postList: heading.extend({ limit: z.number().int().min(1).max(24).default(3) }),
  /** Closing call-to-action panel with contact details. */
  cta: heading.extend({
    actions: z.array(link).default([]),
    showContact: z.boolean().default(true),
  }),
  faq: heading.extend({ items: z.array(z.object({ question: text, answer: text })) }),
  steps: heading.extend({ items: z.array(z.object({ title: text, description: text })) }),
  /** A single highlighted statement, e.g. the tagline or key message. */
  statement: z.object({ eyebrow: text.optional(), text, caption: text.optional() }),
  visionMission: z.object({
    visionLabel: text,
    vision: text,
    missionLabel: text,
    missions: z.array(text),
  }),
  /** PGP public key card (key material from site settings). */
  pgpKey: heading,
  /** Contact form + contact details (details from site settings). */
  contactForm: heading.extend({ interestLabel: text.optional() }),
  /** DF18-CSIRT incident report form (creates a restricted ticket; anchor #incident-form). */
  incidentForm: heading,
} as const

export type BlockType = keyof typeof blockSchemas
export type BlockData<T extends BlockType> = z.infer<(typeof blockSchemas)[T]>

const blockVariants = (Object.keys(blockSchemas) as BlockType[]).map((type) =>
  z.object({ id: z.string().min(1), type: z.literal(type), data: blockSchemas[type] }),
)

export const blockSchema = z.discriminatedUnion(
  'type',
  blockVariants as unknown as [z.ZodObject<{ type: z.ZodLiteral<BlockType> }>],
)

export type Block = { [T in BlockType]: { id: string; type: T; data: BlockData<T> } }[BlockType]
export type BlockInput = {
  [T in BlockType]: { id: string; type: T; data: z.input<(typeof blockSchemas)[T]> }
}[BlockType]

export const sites = ['corporate', 'csirt'] as const
export type Site = (typeof sites)[number]

export const pageSchema = z.object({
  site: z.enum(sites),
  /** Path below the site root without leading slash; the home page is `home`. */
  slug: z.string().regex(/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/),
  title: text,
  seo: z
    .object({
      title: text.optional(),
      description: text.optional(),
      noindex: z.boolean().default(false),
    })
    .default({ noindex: false }),
  blocks: z.array(blockSchema),
  status: z.enum(['draft', 'published', 'archived']).default('published'),
})

export type PageInput = Omit<z.input<typeof pageSchema>, 'blocks'> & { blocks: BlockInput[] }

/** Validate a block list, returning parsed data with defaults applied. */
export function parseBlocks(blocks: unknown): Block[] {
  return z.array(blockSchema).parse(blocks) as Block[]
}

/** A published page as served to the public site. */
export interface Page {
  site: Site
  slug: string
  title: { id: string; en?: string }
  seo: {
    title?: { id: string; en?: string }
    description?: { id: string; en?: string }
    noindex?: boolean
  }
  blocks: Block[]
  updatedAt: string
}
