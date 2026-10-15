/** Turn a lean Mongo document into a plain, serializable DTO (no _id/__v, dates as ISO strings). */
export function toPlain<T>(doc: Record<string, unknown>): T {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(doc)) {
    if (key === '_id' || key === '__v' || key === 'createdAt') continue
    out[key] = value instanceof Date ? value.toISOString() : value
  }
  return out as T
}
