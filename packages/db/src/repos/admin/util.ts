import { isValidObjectId } from 'mongoose'

/** The staff member performing a change (for audit + revisions). */
export type Actor = { id: string; email: string; role: string; ip?: string; userAgent?: string }

/** Lean document → plain object with a string `id` and ISO dates. */
export function withId<T = Record<string, unknown>>(doc: Record<string, unknown>): T & { id: string } {
  const out: Record<string, unknown> = { id: String(doc._id) }
  for (const [key, value] of Object.entries(doc)) {
    if (key === '_id' || key === '__v') continue
    out[key] = value instanceof Date ? value.toISOString() : value
  }
  return out as T & { id: string }
}

export function assertId(id: string) {
  if (!isValidObjectId(id)) throw new Error('Invalid id')
  return id
}
