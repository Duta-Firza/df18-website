import type { Post } from '@df18/content'
import { postSchema } from '@df18/content/schemas'
import { connectDb } from '../../connection'
import { PostModel } from '../../models'
import { saveRevision } from './audit'
import { assertId, withId, type Actor } from './util'

export async function listPostsAdmin({ status, q }: { status?: string; q?: string } = {}) {
  await connectDb()
  const filter: Record<string, unknown> = {}
  if (status) filter.status = status
  if (q) filter.$or = [{ 'title.id': { $regex: escape(q), $options: 'i' } }, { 'title.en': { $regex: escape(q), $options: 'i' } }, { slug: { $regex: escape(q), $options: 'i' } }]
  const docs = await PostModel.find(filter, { content: 0 }).sort({ publishedAt: -1, updatedAt: -1 }).limit(200).lean()
  return docs.map((d) => withId(d))
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function getPostAdmin(id: string) {
  await connectDb()
  const doc = await PostModel.findById(assertId(id)).lean()
  return doc ? withId(doc) : null
}

/**
 * Save a post. `status: 'published'` with a future `publishedAt` schedules it (the public site only
 * lists posts whose publish time has passed).
 */
export async function savePost(
  id: string | null,
  input: unknown,
  { status, publishedAt }: { status: 'draft' | 'published'; publishedAt?: Date | null },
  actor: Actor,
) {
  const data = postSchema.parse(input)
  await connectDb()
  const set = {
    ...data,
    status,
    publishedAt: status === 'published' ? (publishedAt ?? new Date()) : (publishedAt ?? null),
    updatedBy: { id: actor.id, email: actor.email },
  }
  const clash = await PostModel.findOne({ slug: data.slug, ...(id ? { _id: { $ne: id } } : {}) }, { _id: 1 }).lean()
  if (clash) throw new Error('Slug sudah dipakai artikel lain')
  if (id) {
    const before = await PostModel.findById(assertId(id)).lean()
    if (!before) throw new Error('Not found')
    await saveRevision('post', id, before, actor)
    await PostModel.updateOne({ _id: id }, { $set: set })
    return { id, slug: data.slug, previousSlug: before.slug }
  }
  const doc = await PostModel.create(set)
  return { id: String(doc._id), slug: data.slug, previousSlug: null }
}

/**
 * Any post by slug regardless of status or publish time, for authenticated draft-mode preview on the
 * public site (uncached). Unpublished posts get their last update time as the display date.
 */
export async function getPostForPreview(slug: string): Promise<Post | null> {
  await connectDb()
  const doc = await PostModel.findOne({ slug }).lean()
  if (!doc) return null
  const { _id, __v, createdAt, updatedBy, ...rest } = doc as Record<string, unknown>
  const plain = Object.fromEntries(
    Object.entries(rest).map(([k, v]) => [k, v instanceof Date ? v.toISOString() : v]),
  ) as Record<string, unknown> & Omit<Post, 'publishedAt'>
  const date = (v: unknown) => (typeof v === 'string' ? v : undefined)
  return {
    ...plain,
    publishedAt: date(plain.publishedAt) ?? date(plain.updatedAt) ?? new Date().toISOString(),
    tags: plain.tags ?? [],
    author: plain.author || 'DF18',
  }
}

export async function deletePost(id: string, actor: Actor) {
  await connectDb()
  const before = await PostModel.findById(assertId(id)).lean()
  if (!before) return null
  await saveRevision('post', id, before, actor, 'deleted')
  await PostModel.deleteOne({ _id: id })
  return { slug: before.slug }
}

/** Posts whose (scheduled) publish time fell in (since, now] — the worker refreshes their caches. */
export async function postsPublishedBetween(since: Date, until = new Date()) {
  await connectDb()
  const docs = await PostModel.find({ status: 'published', publishedAt: { $gt: since, $lte: until } }, { slug: 1 }).lean()
  return docs.map((d) => d.slug)
}
