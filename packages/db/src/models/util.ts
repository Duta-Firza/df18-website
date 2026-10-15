import mongoose, { type Model, type Schema } from 'mongoose'

/** Register a model once (safe under dev hot-reload). */
export function defineModel<T>(name: string, schema: Schema<T>, collection: string): Model<T> {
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
