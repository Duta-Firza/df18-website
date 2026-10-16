import mongoose, { type Model, type Schema } from 'mongoose'

/**
 * Register a model once per process. In development a reloaded module re-registers it, so schema
 * changes take effect without restarting the dev server (otherwise the cached model silently drops
 * writes to new fields). Models compiled earlier keep working for code that still holds them.
 */
export function defineModel<T>(name: string, schema: Schema<T>, collection: string): Model<T> {
  if (process.env.NODE_ENV !== 'production' && mongoose.models[name]) mongoose.deleteModel(name)
  return (
    (mongoose.models[name] as Model<T> | undefined) ?? mongoose.model<T>(name, schema, collection)
  )
}

/** Localized string sub-document `{ id, en }`. */
export const localizedString = {
  id: { type: String, required: true },
  en: String,
  _id: false,
} as const
