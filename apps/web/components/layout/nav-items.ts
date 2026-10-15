import type { IconName, PillarKey } from '@df18/content'

/** Serializable, already-localized navigation passed from the server header to client menus. */
export type NavPillar = {
  key: PillarKey
  icon: IconName
  name: string
  tagline: string
  services: { slug: string; icon: IconName; name: string }[]
}

export type NavLink = { label: string; path: string; external?: boolean; wide?: boolean }

export type HeaderNav = {
  site: 'corporate' | 'csirt'
  pillars: NavPillar[]
  links: NavLink[]
  labels: {
    solutions: string
    primary: string
    reportIncident: string
    allSolutions: string
    exploreSolutions: string
    openMenu: string
    closeMenu: string
    contactUs: string
  }
}
