import 'server-only'
import type { Site } from '@df18/content/blocks'
import * as db from '@df18/db'
import { unstable_cache } from 'next/cache'

/**
 * Cached data access. Every function is tagged so the admin (Phase 3) can invalidate exactly what
 * changed through /api/internal/revalidate. Results are plain JSON DTOs from @df18/db.
 */
export const tags = {
  settings: 'settings',
  pillars: 'pillars',
  services: 'services',
  pages: 'pages',
  page: (site: Site, slug: string) => `page:${site}:${slug}`,
  posts: 'posts',
  post: (slug: string) => `post:${slug}`,
  partners: 'partners',
  certifications: 'certifications',
  posture: 'posture',
  feeds: 'feeds',
} as const

export const getSettings = unstable_cache(() => db.getSettings(), ['settings'], {
  tags: [tags.settings],
})

export const getPillars = unstable_cache(() => db.getPillars(), ['pillars'], {
  tags: [tags.pillars],
})

export const getServices = unstable_cache(
  (pillar?: string) => db.getServices(pillar),
  ['services'],
  {
    tags: [tags.services],
  },
)

export const getService = unstable_cache(
  (pillar: string, slug: string) => db.getService(pillar, slug),
  ['service'],
  { tags: [tags.services] },
)

export const getPillar = async (key: string) =>
  (await getPillars()).find((p) => p.key === key) ?? null

export function getPage(site: Site, slug: string) {
  return unstable_cache(() => db.getPage(site, slug), ['page', site, slug], {
    tags: [tags.pages, tags.page(site, slug)],
  })()
}

export const listPageSlugs = unstable_cache(
  (site: Site) => db.listPageSlugs(site),
  ['page-slugs'],
  {
    tags: [tags.pages],
  },
)

export const listPosts = unstable_cache(
  (limit: number, skip = 0) => db.listPosts({ limit, skip }),
  ['posts'],
  // Scheduled posts appear once their publish time passes, so don't cache the list forever.
  { tags: [tags.posts], revalidate: 300 },
)

export function getPost(slug: string) {
  return unstable_cache(() => db.getPost(slug), ['post', slug], {
    tags: [tags.posts, tags.post(slug)],
    revalidate: 300,
  })()
}

export const getPartners = unstable_cache(() => db.getPartners(), ['partners'], {
  tags: [tags.partners],
})

export const getCertifications = unstable_cache(() => db.getCertifications(), ['certifications'], {
  tags: [tags.certifications],
})

export const getPostureLinks = unstable_cache(() => db.getPostureLinks(), ['posture'], {
  tags: [tags.posture],
})

export const listFeedItems = unstable_cache(
  (site: Site, limit: number, perSource?: number) => db.listFeedItems({ site, limit, perSource }),
  ['feed-items'],
  { tags: [tags.feeds], revalidate: 600 },
)

/** Navigation tree for the mega-menu, footer and drawer. */
export async function getSolutionsNav() {
  const [pillars, services] = await Promise.all([getPillars(), getServices()])
  return pillars.map((p) => ({ ...p, services: services.filter((s) => s.pillar === p.key) }))
}
