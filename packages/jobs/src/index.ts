import { revalidateWeb } from '@df18/security/revalidate'
import { autoCloseResolvedTickets } from '@df18/ticketing/service'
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
  /** Resolved tickets close after 7 days without a customer reply. */
  'close-resolved-tickets': () => autoCloseResolvedTickets(),
} as const

export type JobName = keyof typeof jobs
