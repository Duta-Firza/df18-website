import mongoose, { type Model, type Schema } from 'mongoose'

/** Path names and types of a schema, including nested schemas (detects schema edits in dev). */
function signature(schema: Schema): string {
  const parts: string[] = []
  schema.eachPath((path, type) => {
    parts.push(`${path}:${type.instance}`)
    const nested = (type as unknown as { schema?: Schema }).schema
    if (nested) parts.push(`${path}{${signature(nested)}}`)
  })
  return parts.sort().join(',')
}

const SIGNATURE = Symbol.for('df18.schemaSignature')

/**
 * Register a model once per process. In development, a reloaded module whose schema changed replaces
 * the registered model (otherwise the cached one silently drops writes to new fields). Only the
 * registry entry is replaced; the open collection is reused.
 */
export function defineModel<T>(name: string, schema: Schema<T>, collection: string): Model<T> {
  const existing = mongoose.models[name] as (Model<T> & { [SIGNATURE]?: string }) | undefined
  if (existing && process.env.NODE_ENV !== 'production' && existing[SIGNATURE] !== signature(schema)) {
    delete (mongoose.models as Record<string, unknown>)[name]
    delete (mongoose.connection.models as Record<string, unknown>)[name]
  } else if (existing) return existing
  const model = mongoose.model<T>(name, schema, collection) as Model<T> & { [SIGNATURE]?: string }
  model[SIGNATURE] = signature(schema)
  return model
}

/** Localized string sub-document `{ id, en }`. */
export const localizedString = {
  id: { type: String, required: true },
  en: String,
  _id: false,
} as const
