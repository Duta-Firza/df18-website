/**
 * Background worker (Docker/VPS deployments). On serverless hosting the same jobs run through
 * POST /api/cron/<job> on the web app instead.
 *
 * Every job runs under a MongoDB lock, so several worker replicas never run the same job twice.
 */
import { disconnectDb, withJobLock } from '@df18/db'
import { jobs, type JobName } from '@df18/jobs'
import { Cron } from 'croner'

const schedules: { job: JobName; pattern: string; lockSeconds: number }[] = [
  { job: 'publish-scheduled', pattern: '0 * * * * *', lockSeconds: 55 },
  { job: 'drain-outbox', pattern: '20 * * * * *', lockSeconds: 55 },
  { job: 'refresh-feeds', pattern: '0 */30 * * * *', lockSeconds: 600 },
  { job: 'close-resolved-tickets', pattern: '0 15 * * * *', lockSeconds: 300 },
  { job: 'sla-check', pattern: '40 * * * * *', lockSeconds: 55 },
  { job: 'analytics-rollup', pattern: '50 */5 * * * *', lockSeconds: 280 },
]

const log = (job: string, message: string, extra?: unknown) =>
  console.log(JSON.stringify({ at: new Date().toISOString(), job, message, ...(extra ? { extra } : {}) }))

const crons = schedules.map(
  ({ job, pattern, lockSeconds }) =>
    new Cron(pattern, { name: job, protect: true, timezone: 'Asia/Jakarta' }, async () => {
      const started = Date.now()
      try {
        const result = await withJobLock<unknown>(job, lockSeconds, () => jobs[job]())
        if (result === null) return log(job, 'skipped (locked by another instance)')
        log(job, `done in ${Date.now() - started}ms`, result)
      } catch (error) {
        log(job, 'failed', error instanceof Error ? error.message : String(error))
      }
    }),
)

log('worker', `started: ${schedules.map((s) => `${s.job} (${s.pattern})`).join(', ')}`)
// Fetch feeds once at boot so a fresh deployment has content.
void crons.find((c) => c.name === 'refresh-feeds')?.trigger()

async function shutdown(signal: string) {
  log('worker', `${signal} received, stopping`)
  for (const c of crons) c.stop()
  await disconnectDb()
  process.exit(0)
}
process.on('SIGTERM', () => void shutdown('SIGTERM'))
process.on('SIGINT', () => void shutdown('SIGINT'))
