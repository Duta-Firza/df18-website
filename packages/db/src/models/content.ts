import { Schema } from 'mongoose'
import { defineModel } from './util'

const { Mixed } = Schema.Types
const timestamps = { timestamps: true } as const

/** Site-wide settings: a single document keyed `global`. */
export const SettingsModel = defineModel(
  'Settings',
  new Schema(
    { key: { type: String, required: true, unique: true }, value: { type: Mixed, required: true } },
    timestamps,
  ),
  'site_settings',
)

export const PillarModel = defineModel(
  'Pillar',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      order: { type: Number, default: 0 },
      icon: String,
      name: Mixed,
      tagline: Mixed,
      summary: Mixed,
      intro: Mixed,
      highlights: Mixed,
      approach: Mixed,
      draft: Boolean,
    },
    timestamps,
  ),
  'pillars',
)

export const ServiceModel = defineModel(
  'Service',
  new Schema(
    {
      pillar: { type: String, required: true },
      slug: { type: String, required: true },
      order: { type: Number, default: 0 },
      icon: String,
      name: Mixed,
      headline: Mixed,
      summary: Mixed,
      body: Mixed,
      features: Mixed,
      outcomes: Mixed,
      faqs: Mixed,
      reviewNote: Mixed,
      draft: Boolean,
    },
    timestamps,
  ).index({ pillar: 1, slug: 1 }, { unique: true }),
  'services',
)

export const PageModel = defineModel(
  'Page',
  new Schema(
    {
      site: { type: String, required: true, enum: ['corporate', 'csirt'] },
      slug: { type: String, required: true },
      title: Mixed,
      seo: Mixed,
      blocks: { type: [Mixed], default: [] },
      status: { type: String, enum: ['draft', 'published', 'archived'], default: 'published' },
      publishedAt: Date,
      /** Unpublished edits: { title, seo, blocks, updatedAt, updatedBy }. */
      draft: Mixed,
      /** When set, the worker publishes the draft at this time. */
      publishAt: Date,
      updatedBy: { id: String, email: String },
    },
    timestamps,
  ).index({ site: 1, slug: 1 }, { unique: true }),
  'pages',
)

export const PostModel = defineModel(
  'Post',
  new Schema(
    {
      slug: { type: String, required: true, unique: true },
      type: { type: String, enum: ['news', 'insight', 'advisory'], default: 'news' },
      title: Mixed,
      excerpt: Mixed,
      content: Mixed,
      cover: Mixed,
      tags: { type: [String], default: [] },
      author: String,
      status: { type: String, enum: ['draft', 'published'], default: 'draft' },
      publishedAt: Date,
      updatedBy: { id: String, email: String },
    },
    timestamps,
  ).index({ status: 1, publishedAt: -1 }),
  'posts',
)

const logoFields = {
  key: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  logo: String,
  width: Number,
  height: Number,
  href: String,
  order: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}

export const PartnerModel = defineModel('Partner', new Schema(logoFields, timestamps), 'partners')

export const CertificationModel = defineModel(
  'Certification',
  new Schema(
    {
      ...logoFields,
      kind: { type: String, enum: ['company', 'staff', 'partner'] },
      description: Mixed,
    },
    timestamps,
  ),
  'certifications',
)

export const PostureLinkModel = defineModel(
  'PostureLink',
  new Schema(
    {
      ...logoFields,
      group: { type: String, enum: ['protocol', 'vulnerability', 'performance'] },
      description: Mixed,
    },
    timestamps,
  ),
  'posture_links',
)
