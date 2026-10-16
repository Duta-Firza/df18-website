import 'server-only'
import { z } from 'zod'
import type { JsonSchema } from '@/components/form/json-schema'

/**
 * zod → JSON Schema for SchemaForm, with two normalisations the form widgets rely on:
 * - unions of literals (e.g. `columns: 2 | 3 | 4`) become a typed `enum` (rendered as a select);
 * - the ±MAX_SAFE_INTEGER bounds zod emits for `.int()` are dropped (so new numbers default to 0).
 */
export function formSchema(schema: z.ZodType): JsonSchema {
  return normalize(z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' }) as JsonSchema)
}

function normalize(input: JsonSchema): JsonSchema {
  const s: JsonSchema = { ...input }
  const variants = s.anyOf ?? s.oneOf
  if (variants?.length && variants.every((v) => v.const !== undefined)) {
    const values = variants.map((v) => v.const as string | number)
    delete s.anyOf
    delete s.oneOf
    return { ...s, type: typeof values[0] === 'number' ? 'number' : 'string', enum: values }
  }
  if (s.minimum !== undefined && Math.abs(s.minimum) >= Number.MAX_SAFE_INTEGER) delete s.minimum
  if (s.maximum !== undefined && Math.abs(s.maximum) >= Number.MAX_SAFE_INTEGER) delete s.maximum
  if (s.properties)
    s.properties = Object.fromEntries(
      Object.entries(s.properties).map(([k, v]) => [k, normalize(v)]),
    )
  if (s.items) s.items = normalize(s.items)
  if (s.anyOf) s.anyOf = s.anyOf.map(normalize)
  if (s.oneOf) s.oneOf = s.oneOf.map(normalize)
  return s
}
