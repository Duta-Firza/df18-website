import { serveMedia } from '@df18/storage/serve'
import type { NextRequest } from 'next/server'

/**
 * Uploaded media served by the admin itself, so library thumbnails and previews of relative
 * `/media/...` URLs don't depend on the public web app.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<'/media/[...key]'>) {
  const { key } = await ctx.params
  return serveMedia(key)
}
