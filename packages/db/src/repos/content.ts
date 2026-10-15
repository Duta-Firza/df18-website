import type {
  Certification,
  LogoItem,
  Pillar,
  PostureLink,
  Service,
  SiteSettings,
} from '@df18/content'
import { blockSchema, type Block, type Page, type Site } from '@df18/content/blocks'
import { connectDb } from '../connection'
import {
  CertificationModel,
  PageModel,
  PartnerModel,
  PillarModel,
  PostureLinkModel,
  ServiceModel,
  SettingsModel,
} from '../models'
import { toPlain } from './util'

export async function getSettings(): Promise<SiteSettings> {
  await connectDb()
  const doc = await SettingsModel.findOne({ key: 'global' }).lean()
  if (!doc) throw new Error('Site settings are missing — run `pnpm db:seed`')
  return doc.value as SiteSettings
}

export async function getPillars(): Promise<Pillar[]> {
  await connectDb()
  const docs = await PillarModel.find().sort({ order: 1 }).lean()
  return docs.map((d) => toPlain<Pillar>(d))
}

export async function getServices(pillar?: string): Promise<Service[]> {
  await connectDb()
  const docs = await ServiceModel.find(pillar ? { pillar } : {})
    .sort({ order: 1 })
    .lean()
  return docs.map((d) => toPlain<Service>(d))
}

export async function getService(pillar: string, slug: string): Promise<Service | null> {
  await connectDb()
  const doc = await ServiceModel.findOne({ pillar, slug }).lean()
  return doc ? toPlain<Service>(doc) : null
}

/** A published page with validated blocks; invalid blocks are dropped (and logged) instead of failing the page. */
export async function getPage(site: Site, slug: string): Promise<Page | null> {
  await connectDb()
  const doc = await PageModel.findOne({ site, slug, status: 'published' }).lean()
  if (!doc) return null
  const blocks: Block[] = []
  for (const raw of (doc.blocks ?? []) as unknown[]) {
    const parsed = blockSchema.safeParse(raw)
    if (parsed.success) blocks.push(parsed.data as Block)
    else console.error(`[db] invalid block on ${site}/${slug}`, parsed.error.issues)
  }
  return {
    site: doc.site as Site,
    slug: doc.slug,
    title: doc.title as Page['title'],
    seo: (doc.seo ?? {}) as Page['seo'],
    blocks,
    updatedAt: (doc.updatedAt as Date | undefined)?.toISOString() ?? new Date(0).toISOString(),
  }
}

/** Slugs of all published pages, for sitemaps and route checks. */
export async function listPageSlugs(site: Site): Promise<{ slug: string; updatedAt: string }[]> {
  await connectDb()
  const docs = await PageModel.find({ site, status: 'published' }, { slug: 1, updatedAt: 1 }).lean()
  return docs.map((d) => ({ slug: d.slug, updatedAt: (d.updatedAt as Date).toISOString() }))
}

export async function getPartners(): Promise<LogoItem[]> {
  await connectDb()
  const docs = await PartnerModel.find({ active: true }).sort({ order: 1 }).lean()
  return docs.map(({ name, logo, width, height, href }) => ({
    name,
    logo: logo ?? '',
    width: width ?? 0,
    height: height ?? 0,
    ...(href ? { href } : {}),
  }))
}

export async function getCertifications(): Promise<Certification[]> {
  await connectDb()
  const docs = await CertificationModel.find({ active: true }).sort({ order: 1 }).lean()
  return docs.map((d) => toPlain<Certification>(d))
}

export async function getPostureLinks(): Promise<PostureLink[]> {
  await connectDb()
  const docs = await PostureLinkModel.find({ active: true }).sort({ order: 1 }).lean()
  return docs.map((d) => toPlain<PostureLink>(d))
}
