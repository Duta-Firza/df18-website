import { Schema } from 'mongoose'
import { defineModel } from './util'

const { Mixed } = Schema.Types

/** Every staff mutation; kept 2 years. */
export const AuditLogModel = defineModel(
  'AuditLog',
  new Schema(
    {
      actor: { id: String, email: String, role: String },
      action: { type: String, required: true },
      entity: { type: { type: String }, id: String, label: String },
      changes: Mixed,
      ip: String,
      userAgent: String,
      at: { type: Date, default: () => new Date() },
    },
    { versionKey: false },
  )
    .index({ at: -1 })
    .index({ 'entity.type': 1, 'entity.id': 1, at: -1 })
    .index({ 'actor.id': 1, at: -1 })
    .index({ at: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 730 }),
  'audit_logs',
)

/** Snapshots taken on publish/save so editors can restore earlier versions. */
export const RevisionModel = defineModel(
  'Revision',
  new Schema(
    {
      entityType: { type: String, required: true },
      entityId: { type: String, required: true },
      snapshot: { type: Mixed, required: true },
      note: String,
      by: { id: String, email: String },
      at: { type: Date, default: () => new Date() },
    },
    { versionKey: false },
  ).index({ entityType: 1, entityId: 1, at: -1 }),
  'revisions',
)

/** Uploaded files. `key` is the storage key; public files are served at /media/<key>. */
export const MediaModel = defineModel(
  'Media',
  new Schema(
    {
      key: { type: String, required: true, unique: true },
      driver: { type: String, enum: ['local', 's3'], required: true },
      filename: { type: String, required: true },
      mime: { type: String, required: true },
      size: { type: Number, required: true },
      width: Number,
      height: Number,
      blurDataURL: String,
      sha256: { type: String, required: true },
      alt: Mixed,
      folder: { type: String, default: 'general' },
      uploadedBy: { id: String, email: String },
    },
    { timestamps: true },
  )
    .index({ sha256: 1 }, { unique: true })
    .index({ folder: 1, createdAt: -1 })
    .index({ filename: 'text' }),
  'media',
)

/** Distributed job locks (one runner per job at a time across instances). */
export const JobLockModel = defineModel(
  'JobLock',
  new Schema(
    { _id: { type: String }, owner: String, expiresAt: { type: Date, required: true } },
    { versionKey: false },
  ).index({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
  'job_locks',
)
