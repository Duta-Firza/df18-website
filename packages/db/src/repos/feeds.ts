import type { FeedItem, FeedSource } from '@df18/content'
import type { Site } from '@df18/content/blocks'
import { connectDb } from '../connection'
import { FeedItemModel, FeedSourceModel } from '../models'

export async function listFeedSources({ activeOnly = true } = {}): Promise<FeedSource[]> {
  await connectDb()
  const docs = await FeedSourceModel.find(activeOnly ? { active: true } : {}).lean()
  return docs.map(({ key, name, url, sites, category, active }) => ({
    key,
    name,
    url,
    sites: sites as FeedSource['sites'],
    category: category as FeedSource['category'],
    active,
  }))
}

/**
 * Latest items from the active sources shown on a site.
 * `perSource` caps items per source so one busy feed doesn't crowd out the others.
 */
export async function listFeedItems({
  site,
  limit = 20,
  perSource,
}: {
  site: Site
  limit?: number
  perSource?: number
}): Promise<FeedItem[]> {
  await connectDb()
  const sources = await FeedSourceModel.find(
    { active: true, sites: site },
    { key: 1, name: 1, category: 1 },
  ).lean()
  const byKey = new Map(sources.map((s) => [s.key, s]))
  if (!byKey.size) return []
  const fetched = await FeedItemModel.find({ source: { $in: [...byKey.keys()] } })
    .sort({ publishedAt: -1 })
    .limit(perSource ? limit * byKey.size : limit)
    .lean()
  const counts = new Map<string, number>()
  const docs = perSource
    ? fetched
        .filter((d) => {
          const n = (counts.get(d.source) ?? 0) + 1
          counts.set(d.source, n)
          return n <= perSource
        })
        .slice(0, limit)
    : fetched
  return docs.map((d) => {
    const source = byKey.get(d.source)!
    return {
      id: String(d._id),
      source: d.source,
      sourceName: source.name,
      category: source.category as FeedItem['category'],
      title: d.title,
      link: d.link,
      summary: d.summary,
      publishedAt: d.publishedAt.toISOString(),
    }
  })
}

export type FeedItemInput = {
  guid: string
  title: string
  link: string
  summary: string
  publishedAt: Date
}

export async function upsertFeedItems(source: string, items: FeedItemInput[]) {
  await connectDb()
  if (!items.length) return 0
  const now = new Date()
  const result = await FeedItemModel.bulkWrite(
    items.map((item) => ({
      updateOne: {
        filter: { source, guid: item.guid },
        update: { $set: { ...item, fetchedAt: now } },
        upsert: true,
      },
    })),
    { ordered: false },
  )
  return result.upsertedCount
}

export async function recordFeedFetch(
  key: string,
  outcome: { status: string; error?: string; etag?: string; lastModified?: string },
) {
  await connectDb()
  await FeedSourceModel.updateOne(
    { key },
    {
      $set: {
        lastFetchedAt: new Date(),
        lastStatus: outcome.status,
        lastError: outcome.error ?? null,
        ...(outcome.etag ? { etag: outcome.etag } : {}),
        ...(outcome.lastModified ? { lastModified: outcome.lastModified } : {}),
      },
    },
  )
}

export async function getFeedSourceState(key: string) {
  await connectDb()
  return FeedSourceModel.findOne({ key }, { etag: 1, lastModified: 1 }).lean()
}
