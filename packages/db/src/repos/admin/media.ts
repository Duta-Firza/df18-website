import { z } from 'zod'
import { connectDb } from '../../connection'
import { MediaModel } from '../../models'
import { assertId, withId } from './util'

export type MediaKind = 'image' | 'document'

export type MediaRecord = {
  id: string
  key: string
  driver: 'local' | 's3'
  filename: string
  mime: string
  size: number
  width?: number
  height?: number
  blurDataURL?: string
  sha256: string
  alt: { id: string; en: string }
  folder: string
  uploadedBy?: { id?: string; email?: string }
  createdAt: string
  updatedAt: string
}

export type NewMedia = Omit<MediaRecord, 'id' | 'createdAt' | 'updatedAt' | 'alt' | 'folder'> & {
  alt?: { id: string; en: string }
  folder?: string
}

export const mediaFolderSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(
    /^[a-z0-9][a-z0-9-]{0,39}$/,
    'Folder hanya boleh huruf kecil, angka, dan tanda hubung (maks. 40).',
  )

export const mediaMetaSchema = z.object({
  alt: z.object({
    id: z.string().trim().max(300, 'Maksimal 300 karakter'),
    en: z.string().trim().max(300, 'Maksimal 300 karakter'),
  }),
  folder: mediaFolderSchema,
})

export type MediaMeta = z.infer<typeof mediaMetaSchema>

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function toRecord(doc: Record<string, unknown>): MediaRecord {
  const out = withId<MediaRecord>(doc)
  const alt = (doc.alt ?? {}) as { id?: unknown; en?: unknown }
  return {
    ...out,
    alt: { id: String(alt.id ?? ''), en: String(alt.en ?? '') },
    folder: out.folder ?? 'general',
  }
}

export async function createMedia(input: NewMedia): Promise<MediaRecord> {
  await connectDb()
  const doc = await MediaModel.create({
    ...input,
    alt: input.alt ?? { id: '', en: '' },
    folder: input.folder ?? 'general',
  })
  return toRecord(doc.toObject())
}

export async function listMedia({
  q,
  kind,
  page = 1,
  pageSize = 40,
}: { q?: string; kind?: MediaKind; page?: number; pageSize?: number } = {}) {
  await connectDb()
  const size = Math.min(Math.max(Math.trunc(pageSize) || 40, 1), 100)
  const current = Math.max(Math.trunc(page) || 1, 1)
  const filter: Record<string, unknown> = {}
  const term = q?.trim().slice(0, 100)
  if (term) filter.filename = { $regex: escape(term), $options: 'i' }
  if (kind === 'image') filter.mime = { $regex: '^image/' }
  if (kind === 'document') filter.mime = { $not: /^image\// }
  const [docs, total] = await Promise.all([
    MediaModel.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((current - 1) * size)
      .limit(size)
      .lean(),
    MediaModel.countDocuments(filter),
  ])
  return {
    items: docs.map((d) => toRecord(d)),
    total,
    page: current,
    pageSize: size,
    hasMore: current * size < total,
  }
}

export async function getMedia(id: string): Promise<MediaRecord | null> {
  await connectDb()
  const doc = await MediaModel.findById(assertId(id)).lean()
  return doc ? toRecord(doc) : null
}

export async function findMediaBySha256(sha256: string): Promise<MediaRecord | null> {
  await connectDb()
  const doc = await MediaModel.findOne({ sha256 }).sort({ createdAt: 1 }).lean()
  return doc ? toRecord(doc) : null
}

/** Update alt text and folder; returns the previous and updated record (null when not found). */
export async function updateMediaMeta(id: string, input: unknown) {
  const data = mediaMetaSchema.parse(input)
  await connectDb()
  const before = await MediaModel.findById(assertId(id)).lean()
  if (!before) return null
  const after = await MediaModel.findByIdAndUpdate(
    id,
    { $set: { alt: data.alt, folder: data.folder } },
    { returnDocument: 'after' },
  ).lean()
  return { before: toRecord(before), after: toRecord(after!) }
}

/** Remove the record; returns it so the caller can delete the stored file. */
export async function deleteMedia(id: string): Promise<MediaRecord | null> {
  await connectDb()
  const doc = await MediaModel.findByIdAndDelete(assertId(id)).lean()
  return doc ? toRecord(doc) : null
}
