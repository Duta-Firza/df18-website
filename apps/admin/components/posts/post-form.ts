import 'server-only'
import { postSchema } from '@df18/content/schemas'
import type { JsonSchema } from '@/components/form/json-schema'
import { formSchema } from '@/components/pages/form-schema'

const order = ['title', 'slug', 'type', 'excerpt', 'content', 'cover', 'tags', 'author'] as const

/** JSON Schema for the post form, with fields in editing order (title before slug). */
export function postFormSchema(): JsonSchema {
  const schema = formSchema(postSchema)
  const props = schema.properties ?? {}
  return {
    ...schema,
    properties: Object.fromEntries([
      ...order.filter((k) => k in props).map((k) => [k, props[k]!]),
      ...Object.entries(props).filter(([k]) => !(order as readonly string[]).includes(k)),
    ]),
  }
}

/** Form value for a stored post (only the editable fields). */
export function postFormValue(post: Record<string, unknown> | null): Record<string, unknown> {
  if (!post) {
    return {
      title: { id: '' },
      slug: '',
      type: 'news',
      excerpt: { id: '' },
      content: { id: { type: 'doc', content: [] } },
      tags: [],
      author: 'DF18',
    }
  }
  return Object.fromEntries(
    order.filter((k) => post[k] !== undefined && post[k] !== null).map((k) => [k, post[k]]),
  )
}
