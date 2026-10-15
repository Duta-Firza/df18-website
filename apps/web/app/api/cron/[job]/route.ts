import { jobs, type JobName } from '@df18/jobs'
import { revalidateTag } from 'next/cache'
import { timingSafeEqual } from 'node:crypto'

export const maxDuration = 60

/**
 * Scheduled jobs for serverless hosting (on Docker the worker runs them).
 * Call with `Authorization: Bearer <CRON_SECRET>`.
 */
export async function POST(request: Request, ctx: RouteContext<'/api/cron/[job]'>) {
  const secret = process.env.CRON_SECRET
  const given = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
  if (
    !secret ||
    given.length !== secret.length ||
    !timingSafeEqual(Buffer.from(given), Buffer.from(secret))
  ) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }
  const { job } = await ctx.params
  if (!(job in jobs)) return Response.json({ error: 'unknown_job' }, { status: 404 })
  const result = await jobs[job as JobName]()
  if (job === 'refresh-feeds') revalidateTag('feeds', 'max')
  return Response.json({ job, result })
}

export const GET = POST
