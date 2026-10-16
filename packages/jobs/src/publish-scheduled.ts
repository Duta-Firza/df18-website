import { postsPublishedBetween, publishDuePages, type Actor } from '@df18/db/admin'
import { revalidateWeb } from '@df18/security/revalidate'

const system: Actor = { id: 'system', email: 'worker@df18', role: 'system' }

/**
 * Publish page drafts whose scheduled time has passed and refresh caches for posts that just went
 * live. `windowMinutes` should exceed the run interval so nothing is missed between runs.
 */
export async function publishScheduled({ windowMinutes = 3 } = {}) {
  const pages = await publishDuePages(system)
  const posts = await postsPublishedBetween(new Date(Date.now() - windowMinutes * 60_000))
  const tags = [
    ...pages.flatMap((p) => [`page:${p.site}:${p.slug}`, 'pages']),
    ...(posts.length ? ['posts', ...posts.map((slug) => `post:${slug}`)] : []),
  ]
  const revalidated = tags.length ? await revalidateWeb(tags) : null
  return { pages: pages.map((p) => `${p.site}/${p.slug}`), posts, revalidated }
}
