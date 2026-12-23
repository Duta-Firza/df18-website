/**
 * Seeds initial content. Existing documents are left untouched unless --force is given,
 * so re-running never overwrites edits made in the CMS.
 * --if-empty seeds only a database without site settings (a first deploy) and otherwise does
 * nothing, so content deleted in the CMS is not brought back (deploy/vm/activate.sh uses it).
 * Run: pnpm db:seed [--force | --if-empty]
 */
import { pageSchema } from '@df18/content/blocks'
import * as seed from '@df18/content/seed'
import type { Model } from 'mongoose'
import { connectDb, disconnectDb } from '../connection'
import {
  CannedResponseModel,
  CertificationModel,
  FeedSourceModel,
  PageModel,
  PartnerModel,
  PillarModel,
  PostModel,
  PostureLinkModel,
  ServiceModel,
  SettingsModel,
  TicketCategoryModel,
} from '../models'

const force = process.argv.includes('--force')
const ifEmpty = process.argv.includes('--if-empty')
if (force && ifEmpty) {
  console.error('--force and --if-empty cannot be combined')
  process.exit(2)
}
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

async function upsert<T>(
  model: Model<T>,
  items: { filter: Record<string, unknown>; doc: Record<string, unknown> }[],
) {
  let created = 0
  let updated = 0
  for (const { filter, doc } of items) {
    const res = await model.updateOne(filter, force ? { $set: doc } : { $setOnInsert: doc }, {
      upsert: true,
    })
    if (res.upsertedCount) created++
    else if (force && res.modifiedCount) updated++
  }
  console.log(
    `${model.collection.collectionName.padEnd(16)} +${created} created, ${updated} updated, ${items.length} total`,
  )
}

await connectDb()

if (ifEmpty && (await SettingsModel.exists({ key: 'global' }))) {
  console.log('site settings exist: seed skipped (--if-empty)')
  await disconnectDb()
  process.exit(0)
}

await upsert(SettingsModel, [
  { filter: { key: 'global' }, doc: { key: 'global', value: seed.settings } },
])
await upsert(
  PillarModel,
  seed.pillars.map((p) => ({ filter: { key: p.key }, doc: { ...p } })),
)
await upsert(
  ServiceModel,
  seed.services.map((s) => ({ filter: { pillar: s.pillar, slug: s.slug }, doc: { ...s } })),
)
await upsert(
  PageModel,
  seed.pages.map((page) => {
    const parsed = pageSchema.parse(page)
    return {
      filter: { site: parsed.site, slug: parsed.slug },
      doc: { ...parsed, publishedAt: new Date() },
    }
  }),
)
await upsert(
  PostModel,
  seed.posts.map((p) => ({
    filter: { slug: p.slug },
    doc: { ...p, publishedAt: new Date(p.publishedAt) },
  })),
)
await upsert(
  PartnerModel,
  seed.partners.map((p, i) => ({
    filter: { key: slug(p.name) },
    doc: { ...p, key: slug(p.name), order: i },
  })),
)
await upsert(
  CertificationModel,
  seed.certifications.map((c, i) => ({
    filter: { key: slug(c.name) },
    doc: { ...c, key: slug(c.name), order: i },
  })),
)
await upsert(
  PostureLinkModel,
  seed.postureLinks.map((l, i) => ({
    filter: { key: slug(l.name) },
    doc: { ...l, key: slug(l.name), order: i },
  })),
)
await upsert(
  FeedSourceModel,
  seed.feedSources.map((f) => ({ filter: { key: f.key }, doc: { ...f } })),
)
// Agent assignments (agentIds) are left alone, also with --force.
await upsert(
  TicketCategoryModel,
  seed.ticketCategories.map((c, i) => ({ filter: { key: c.key }, doc: { ...c, order: i, active: true } })),
)
await upsert(
  CannedResponseModel,
  seed.cannedResponses.map((c, i) => ({ filter: { title: c.title }, doc: { ...c, order: i, active: true } })),
)

await disconnectDb()
