import { serveMedia } from '@df18/storage/serve'
import type { NextRequest } from 'next/server'

/** Uploaded media (local storage driver). Keys are validated and the type comes from a whitelist. */
export async function GET(_request: NextRequest, ctx: RouteContext<'/media/[...key]'>) {
  const { key } = await ctx.params
  return serveMedia(key)
}
