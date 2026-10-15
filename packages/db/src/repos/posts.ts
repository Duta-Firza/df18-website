import type { Post } from '@df18/content'
import { connectDb } from '../connection'
import { PostModel } from '../models'
import { toPlain } from './util'

const publishedNow = () => ({ status: 'published', publishedAt: { $lte: new Date() } })

export async function listPosts({ limit = 12, skip = 0 } = {}): Promise<{
  posts: Post[]
  total: number
}> {
  await connectDb()
  const [docs, total] = await Promise.all([
    PostModel.find(publishedNow(), { content: 0 })
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PostModel.countDocuments(publishedNow()),
  ])
  return {
    posts: docs.map((d) => toPlain<Post>({ ...d, content: { id: { type: 'doc', content: [] } } })),
    total,
  }
}

export async function getPost(slug: string): Promise<Post | null> {
  await connectDb()
  const doc = await PostModel.findOne({ slug, ...publishedNow() }).lean()
  return doc ? toPlain<Post>(doc) : null
}
