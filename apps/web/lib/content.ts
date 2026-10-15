import { t, type Locale, type PillarKey } from '@df18/content'
import { pillars, services } from '@df18/content/fixtures'

/**
 * Content access for Phase 1 (static fixtures). Phase 2 swaps these for cached MongoDB repositories
 * with the same shapes, so pages don't change.
 */
export function getPillars() {
  return [...pillars].sort((a, b) => a.order - b.order)
}

export function getPillar(key: string) {
  return pillars.find((p) => p.key === key)
}

export function getServices(pillar?: PillarKey) {
  return services.filter((s) => !pillar || s.pillar === pillar).sort((a, b) => a.order - b.order)
}

export function getService(pillar: string, slug: string) {
  return services.find((s) => s.pillar === pillar && s.slug === slug)
}

/** Serializable navigation tree for the mega-menu and mobile drawer. */
export function getSolutionsNav(locale: Locale) {
  return getPillars().map((p) => ({
    key: p.key,
    icon: p.icon,
    name: t(p.name, locale),
    tagline: t(p.tagline, locale),
    services: getServices(p.key).map((s) => ({
      slug: s.slug,
      icon: s.icon,
      name: t(s.name, locale),
    })),
  }))
}

export type SolutionsNav = ReturnType<typeof getSolutionsNav>
