import { drainOutbox } from './drain-outbox'
import { refreshFeeds } from './refresh-feeds'

export { drainOutbox, refreshFeeds }
export { parseFeed, toPlainText } from './parse-feed'

/** Jobs runnable via the CLI, the worker (Phase 3) or the authenticated /api/cron/[job] route. */
export const jobs = {
  'refresh-feeds': refreshFeeds,
  'drain-outbox': () => drainOutbox(),
} as const

export type JobName = keyof typeof jobs
