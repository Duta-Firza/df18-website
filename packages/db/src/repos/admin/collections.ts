import {
  certificationSchema,
  feedSourceSchema,
  partnerSchema,
  pillarSchema,
  postureLinkSchema,
  serviceSchema,
} from '@df18/content/schemas'
import type { Model } from 'mongoose'
import type { z } from 'zod'
import { connectDb } from '../../connection'
import {
  CertificationModel,
  FeedSourceModel,
  PartnerModel,
  PillarModel,
  PostureLinkModel,
  ServiceModel,
} from '../../models'
import { saveRevision } from './audit'
import { assertId, withId, type Actor } from './util'

const keyOf = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/**
 * Editable collections managed through generic list/create/update/delete screens in the admin.
 * `tags` are the public-site cache tags to invalidate after a change.
 */
export const collections = {
  pillars: { model: PillarModel, schema: pillarSchema, sort: { order: 1 }, tags: ['pillars'], label: 'name', creatable: false },
  services: { model: ServiceModel, schema: serviceSchema, sort: { pillar: 1, order: 1 }, tags: ['services'], label: 'name', creatable: true },
  partners: { model: PartnerModel, schema: partnerSchema, sort: { order: 1 }, tags: ['partners'], label: 'name', creatable: true },
  certifications: { model: CertificationModel, schema: certificationSchema, sort: { order: 1 }, tags: ['certifications'], label: 'name', creatable: true },
  posture: { model: PostureLinkModel, schema: postureLinkSchema, sort: { group: 1, order: 1 }, tags: ['posture'], label: 'name', creatable: true },
  feeds: { model: FeedSourceModel, schema: feedSourceSchema, sort: { key: 1 }, tags: ['feeds'], label: 'name', creatable: true },
} as const satisfies Record<
  string,
  { model: unknown; schema: z.ZodObject; sort: Record<string, 1 | -1>; tags: readonly string[] | string[]; label: string; creatable: boolean }
>

export type CollectionName = keyof typeof collections

const model = (name: CollectionName) => collections[name].model as unknown as Model<Record<string, unknown>>

export async function listCollection(name: CollectionName) {
  await connectDb()
  const docs = await model(name).find().sort(collections[name].sort).lean()
  return docs.map((d) => withId(d))
}

export async function getCollectionItem(name: CollectionName, id: string) {
  await connectDb()
  const doc = await model(name).findById(assertId(id)).lean()
  return doc ? withId(doc) : null
}

/** Validate with the collection schema and save; returns the parsed data. */
export async function saveCollectionItem(name: CollectionName, id: string | null, input: unknown, actor: Actor) {
  const data = collections[name].schema.parse(input) as Record<string, unknown>
  await connectDb()
  // Logo-style collections are addressed by a stable key derived from the name.
  if (['partners', 'certifications', 'posture'].includes(name)) data.key = keyOf(String(data.name))
  if (id) {
    const before = await model(name).findById(assertId(id)).lean()
    if (!before) throw new Error('Not found')
    await saveRevision(name, id, before, actor)
    await model(name).updateOne({ _id: id }, { $set: data })
    return { id, data }
  }
  if (!collections[name].creatable) throw new Error('This collection is fixed')
  const doc = await model(name).create(data)
  return { id: String(doc._id), data }
}

export async function deleteCollectionItem(name: CollectionName, id: string, actor: Actor) {
  if (!collections[name].creatable) throw new Error('This collection is fixed')
  await connectDb()
  const before = await model(name).findById(assertId(id)).lean()
  if (!before) return null
  await saveRevision(name, id, before, actor, 'deleted')
  await model(name).deleteOne({ _id: id })
  return withId(before)
}
