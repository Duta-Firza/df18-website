import { verifyRequest } from '@df18/security/hmac'
import { revalidateTag } from 'next/cache'
import { z } from 'zod'

const body = z.object({ tags: z.array(z.string().min(1).max(256)).min(1).max(50) })

/**
 * Cache invalidation for the admin app: POST {"tags": [...]} signed with REVALIDATE_SECRET
 * (header `x-df18-signature: t=<unix>,v1=<hmac>`). Tags expire immediately, so the next
 * request renders fresh content.
 */
export async function POST(request: Request) {
  const raw = await request.text()
  if (!verifyRequest(process.env.REVALIDATE_SECRET, request.headers.get('x-df18-signature'), raw)) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }
  const parsed = body.safeParse(JSON.parse(raw || '{}'))
  if (!parsed.success) return Response.json({ error: 'invalid_body' }, { status: 400 })
  for (const tag of parsed.data.tags) revalidateTag(tag, { expire: 0 })
  return Response.json({ revalidated: parsed.data.tags, at: new Date().toISOString() })
}
