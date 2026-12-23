import type { PageInput } from '../blocks'
import { aboutPage } from './pages/about'
import { csirtHomePage, csirtReportPage } from './pages/csirt'
import { contactPage, csirtThreatFeedPage, newsroomPage, threatIntelPage } from './pages/feeds'
import { homePage } from './pages/home'
import { privacyAnalyticsHtml, privacyPage, termsPage } from './pages/legal'
import { rfc2350Page } from './pages/rfc2350'
import { solutionsPage } from './pages/solutions'
import { trustPage } from './pages/trust'

export { feedSources } from './feed-sources'
export { html } from './html'
export { privacyAnalyticsHtml }
export { pillars } from './pillars'
export { posts } from './posts'
export { services } from './services'
export { cannedResponses, ticketCategories } from './tickets'
export { certifications, partners, postureLinks, site as settings } from './site'

export const pages: PageInput[] = [
  homePage,
  solutionsPage,
  aboutPage,
  trustPage,
  contactPage,
  newsroomPage,
  threatIntelPage,
  privacyPage,
  termsPage,
  csirtHomePage,
  rfc2350Page,
  csirtReportPage,
  csirtThreatFeedPage,
]
