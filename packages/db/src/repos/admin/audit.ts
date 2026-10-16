import { connectDb } from '../../connection'
import { AuditLogModel, RevisionModel } from '../../models'
import { withId, type Actor } from './util'

export type AuditEntity = { type: string; id?: string; label?: string }

/** Record a staff action. Secrets must never be passed in `changes`. */
export async function recordAudit(actor: Actor, action: string, entity: AuditEntity, changes?: unknown) {
  await connectDb()
  await AuditLogModel.create({
    actor: { id: actor.id, email: actor.email, role: actor.role },
    action,
    entity,
    changes,
    ip: actor.ip,
    userAgent: actor.userAgent?.slice(0, 300),
  })
}

export async function listAudit({
  page = 1,
  pageSize = 50,
  entityType,
  actorId,
}: { page?: number; pageSize?: number; entityType?: string; actorId?: string } = {}) {
  await connectDb()
  const filter = { ...(entityType ? { 'entity.type': entityType } : {}), ...(actorId ? { 'actor.id': actorId } : {}) }
  const [items, total] = await Promise.all([
    AuditLogModel.find(filter).sort({ at: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    AuditLogModel.countDocuments(filter),
  ])
  return { items: items.map((d) => withId(d)), total }
}

export async function saveRevision(entityType: string, entityId: string, snapshot: unknown, actor: Actor, note?: string) {
  await connectDb()
  await RevisionModel.create({ entityType, entityId, snapshot, note, by: { id: actor.id, email: actor.email } })
  // Keep the 30 most recent revisions per entity.
  const old = await RevisionModel.find({ entityType, entityId }, { _id: 1 }).sort({ at: -1 }).skip(30).lean()
  if (old.length) await RevisionModel.deleteMany({ _id: { $in: old.map((o) => o._id) } })
}

export async function listRevisions(entityType: string, entityId: string) {
  await connectDb()
  const docs = await RevisionModel.find({ entityType, entityId }, { snapshot: 0 }).sort({ at: -1 }).limit(30).lean()
  return docs.map((d) => withId(d))
}

export async function getRevision(id: string) {
  await connectDb()
  const doc = await RevisionModel.findById(id).lean()
  return doc ? withId(doc) : null
}
