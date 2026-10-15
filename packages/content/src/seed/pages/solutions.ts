import type { PageInput } from '../../blocks'
import { home } from '../home-copy'

export const solutionsPage: PageInput = {
  site: 'corporate',
  slug: 'solutions',
  title: { id: 'Solusi', en: 'Solutions' },
  seo: { description: home.pillars.description },
  blocks: [
    {
      id: 'hero',
      type: 'pageHero',
      data: {
        eyebrow: home.pillars.eyebrow,
        title: home.pillars.title,
        description: home.pillars.description,
      },
    },
    { id: 'pillars', type: 'pillarGrid', data: home.pillars },
    { id: 'contact', type: 'cta', data: { ...home.contact, showContact: true } },
  ],
}
