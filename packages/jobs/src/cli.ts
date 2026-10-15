/**
 * Run a job once: pnpm --filter @df18/jobs run-job refresh-feeds
 */
import { disconnectDb } from '@df18/db'
import { jobs, type JobName } from './index'

const name = process.argv[2] as JobName
if (!(name in jobs)) {
  console.error(`Unknown job "${name}". Available: ${Object.keys(jobs).join(', ')}`)
  process.exit(1)
}
console.log(JSON.stringify(await jobs[name](), null, 2))
await disconnectDb()
