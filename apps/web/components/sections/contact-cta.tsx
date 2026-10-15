import { CtaBlock } from '@/components/blocks/cta'
import { getPage } from '@/lib/data'
import { getLinker } from '@/lib/server-context'

/** The closing call-to-action from the home page, reused on collection pages (pillars, services, posts). */
export async function ContactCta() {
  const [base, home] = await Promise.all([getLinker(), getPage('corporate', 'home')])
  const block = home?.blocks.find((b) => b.type === 'cta')
  if (!block || block.type !== 'cta') return null
  return <CtaBlock {...base} data={block.data} />
}
