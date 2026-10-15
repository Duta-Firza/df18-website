import type { Site } from '@df18/content/blocks'

/** Which site the request is for, plus the base URLs needed to build cross-host links. */
export type SiteContext = {
  site: Site
  webUrl: string
  csirtUrl: string | null
}

export const SITE_HEADER = 'x-df18-site'
