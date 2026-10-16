import { t as tr } from '@df18/content'
import type { Block, Page } from '@df18/content/blocks'
import type { ReactNode } from 'react'
import { getLinker } from '@/lib/server-context'
import { routes } from '@/lib/links'
import { ContactFormBlock } from './contact-form'
import { CsirtCalloutBlock } from './csirt-callout'
import { CtaBlock } from './cta'
import { DocumentMetaBlock } from './document-meta'
import { FaqBlock } from './faq'
import { FeatureGridBlock } from './feature-grid'
import { HeroBlock } from './hero'
import { IncidentFormBlock } from './incident-form'
import { PageHeroBlock } from './page-hero'
import { PgpKeyBlock } from './pgp-key'
import { PillarGridBlock } from './pillar-grid'
import { PostListBlock } from './post-list'
import { PostureBlock } from './posture'
import { RichTextBlock } from './rich-text'
import { ServiceBentoBlock } from './service-bento'
import { StatementBlock } from './statement'
import { StatsBlock } from './stats'
import { StepsBlock } from './steps'
import { ThreatFeedBlock } from './threat-feed'
import { TrustBlock } from './trust'
import { VisionMissionBlock } from './vision-mission'

/** Render a CMS page: each block maps to its component; unknown types are skipped. */
export async function RenderPage({ page }: { page: Page }) {
  const { locale, ctx, link } = await getLinker()
  const base = { locale, ctx, link }
  const home =
    ctx.site === 'csirt'
      ? { label: 'DF18-CSIRT', href: link(routes.csirt) }
      : { label: 'DF18', href: link('/') }
  // Home pages need no breadcrumb.
  const crumbs = page.slug === 'home' ? [] : [home, { label: tr(page.title, locale) }]

  const render = (block: Block): ReactNode => {
    switch (block.type) {
      case 'hero':
        return <HeroBlock {...base} data={block.data} />
      case 'pageHero':
        return <PageHeroBlock {...base} data={block.data} crumbs={crumbs} />
      case 'richText':
        return <RichTextBlock {...base} data={block.data} />
      case 'documentMeta':
        return <DocumentMetaBlock {...base} data={block.data} />
      case 'pillarGrid':
        return <PillarGridBlock {...base} data={block.data} />
      case 'featureGrid':
        return <FeatureGridBlock {...base} data={block.data} />
      case 'stats':
        return <StatsBlock {...base} data={block.data} />
      case 'serviceBento':
        return <ServiceBentoBlock {...base} data={block.data} />
      case 'csirtCallout':
        return <CsirtCalloutBlock {...base} data={block.data} />
      case 'trust':
        return <TrustBlock {...base} data={block.data} />
      case 'posture':
        return <PostureBlock {...base} data={block.data} />
      case 'threatFeed':
        return <ThreatFeedBlock {...base} data={block.data} />
      case 'postList':
        return <PostListBlock {...base} data={block.data} />
      case 'cta':
        return <CtaBlock {...base} data={block.data} />
      case 'faq':
        return <FaqBlock {...base} data={block.data} />
      case 'steps':
        return <StepsBlock {...base} data={block.data} />
      case 'statement':
        return <StatementBlock {...base} data={block.data} />
      case 'visionMission':
        return <VisionMissionBlock {...base} data={block.data} />
      case 'pgpKey':
        return <PgpKeyBlock {...base} data={block.data} />
      case 'contactForm':
        return <ContactFormBlock {...base} data={block.data} />
      case 'incidentForm':
        return <IncidentFormBlock {...base} data={block.data} />
      default:
        return null
    }
  }

  return (
    <>
      {page.blocks.map((block) => (
        <div key={block.id} data-block={block.type}>
          {render(block)}
        </div>
      ))}
    </>
  )
}
