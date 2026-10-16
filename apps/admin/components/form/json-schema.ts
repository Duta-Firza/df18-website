/** The subset of JSON Schema produced by zod's toJSONSchema that the admin form understands. */
export type JsonSchema = {
  type?: 'object' | 'array' | 'string' | 'number' | 'integer' | 'boolean' | 'null'
  properties?: Record<string, JsonSchema>
  required?: string[]
  items?: JsonSchema
  enum?: (string | number)[]
  const?: unknown
  default?: unknown
  format?: string
  minimum?: number
  maximum?: number
  anyOf?: JsonSchema[]
  oneOf?: JsonSchema[]
  minItems?: number
  pattern?: string
}

/** Collapse optional/nullable unions to the concrete schema. */
export function concrete(schema: JsonSchema): JsonSchema {
  const variants = schema.anyOf ?? schema.oneOf
  // z.union([z.literal(2), z.literal(3)]) → a plain enum (rendered as a select).
  if (variants?.length && variants.every((v) => v.const !== undefined)) {
    const values = variants.map((v) => v.const as string | number)
    return { type: typeof values[0] === 'number' ? 'number' : 'string', enum: values, default: schema.default }
  }
  if (variants) {
    const real = variants.filter((v) => v.type !== 'null')
    if (real.length === 1) return concrete({ ...real[0]!, default: schema.default ?? real[0]!.default })
  }
  return schema
}

export const isLocalized = (s: JsonSchema) =>
  s.type === 'object' && !!s.properties && Object.keys(s.properties).every((k) => k === 'id' || k === 'en') && 'id' in s.properties

export const isRichDoc = (s: JsonSchema) => s.type === 'object' && s.properties?.type?.const === 'doc'

/** Empty value for a schema (used when adding array items / blocks). */
export function createDefault(input: JsonSchema): unknown {
  const s = concrete(input)
  if (s.default !== undefined) return structuredClone(s.default)
  if (s.const !== undefined) return s.const
  if (isRichDoc(s)) return { type: 'doc', content: [] }
  if (s.enum) return s.enum[0]
  switch (s.type) {
    case 'object': {
      const out: Record<string, unknown> = {}
      for (const [key, prop] of Object.entries(s.properties ?? {})) {
        if (s.required?.includes(key) || isLocalized(s) ) out[key] = createDefault(prop)
      }
      return out
    }
    case 'array':
      return []
    case 'string':
      return ''
    case 'number':
    case 'integer':
      // zod's .int() emits ±MAX_SAFE_INTEGER bounds; only honour meaningful minimums.
      return s.minimum !== undefined && s.minimum > -1e9 ? s.minimum : 0
    case 'boolean':
      return false
    default:
      return null
  }
}
