import { rollupAnalytics } from '@df18/analytics/rollup'
import { pruneRawEvents } from '@df18/analytics/settings'
import { revalidateWeb } from '@df18/security/revalidate'
import { autoCloseResolvedTickets, checkSlaTimers } from '@df18/ticketing/service'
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
  /** SLA warnings (75 %) and breaches → timeline entries + emails. */
  'sla-check': () => checkSlaTimers(),
  /** Visitor analytics: daily rollups of today and yesterday (+ missed days). */
  'analytics-rollup': async () => {
    const pruned = await pruneRawEvents()
    const days = (await rollupAnalytics()).map((r) => `${r.day}: ${r.events} events → ${r.docs} rows`)
    return { pruned, days }
  },
} as const

export type JobName = keyof typeof jobs
