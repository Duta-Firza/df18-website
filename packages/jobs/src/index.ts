import { revalidateWeb } from '@df18/security/revalidate'
import { drainOutbox } from './drain-outbox'
import { publishScheduled } from './publish-scheduled'
import { refreshFeeds } from './refresh-feeds'

export { drainOutbox, publishScheduled, refreshFeeds }
export { parseFeed, toPlainText } from './parse-feed'

/** Jobs runnable via the CLI, the worker (Phase 3) or the authenticated /api/cron/[job] route. */
export const jobs = {
  'refresh-feeds': async () => {
    const results = await refreshFeeds()
    if (results.some((r) => r.status === 'ok')) await revalidateWeb(['feeds'])
    return results
  },
  'drain-outbox': () => drainOutbox(),
  'publish-scheduled': () => publishScheduled(),
} as const

export type JobName = keyof typeof jobs
