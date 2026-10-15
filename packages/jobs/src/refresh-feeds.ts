import { getFeedSourceState, listFeedSources, recordFeedFetch, upsertFeedItems } from '@df18/db'
import { safeFetch } from '@df18/security/safe-fetch'
import { parseFeed } from './parse-feed'

export type FeedRefreshResult = { source: string; status: string; items?: number; error?: string }

/** Fetch every active feed source (conditional GET) and store new items. */
export async function refreshFeeds(): Promise<FeedRefreshResult[]> {
  const sources = await listFeedSources()
  return Promise.all(
    sources.map(async (source): Promise<FeedRefreshResult> => {
      try {
        const state = await getFeedSourceState(source.key)
        const res = await safeFetch(source.url, {
          headers: {
            accept: 'application/rss+xml, application/atom+xml, application/xml;q=0.9, */*;q=0.5',
            ...(state?.etag ? { 'if-none-match': state.etag } : {}),
            ...(state?.lastModified ? { 'if-modified-since': state.lastModified } : {}),
          },
        })
        if (res.status === 304) {
          await recordFeedFetch(source.key, { status: 'not-modified' })
          return { source: source.key, status: 'not-modified' }
        }
        if (res.status !== 200) throw new Error(`HTTP ${res.status}`)
        const items = parseFeed(res.body)
        const created = await upsertFeedItems(source.key, items)
        await recordFeedFetch(source.key, {
          status: 'ok',
          etag: res.headers.get('etag') ?? undefined,
          lastModified: res.headers.get('last-modified') ?? undefined,
        })
        return { source: source.key, status: 'ok', items: created }
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        await recordFeedFetch(source.key, { status: 'error', error: message })
        return { source: source.key, status: 'error', error: message }
      }
    }),
  )
}
